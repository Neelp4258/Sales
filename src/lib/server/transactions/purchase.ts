// ═══════════════════════════════════════════════════════════════════
// PURCHASE TRANSACTION SERVICE
// Atomic operations for purchase flow with inventory and ledger updates
// ═══════════════════════════════════════════════════════════════════

import { adminDb, FieldValue, Timestamp } from '$lib/firebase/admin';
import { COLLECTIONS } from '$lib/firebase/collections';
import { generateSequenceNumber } from '../sequence';
import type {
	PurchaseInvoice,
	PurchaseInvoiceItem,
	Vendor,
	Product,
	InventoryMovement,
	VendorLedgerEntry
} from '$lib/types';

interface CreatePurchaseInvoiceResult {
	success: boolean;
	invoiceId?: string;
	internalNumber?: string;
	error?: string;
}

interface PurchaseInvoiceItemInput {
	productId: string;
	quantity: number;
	unitPrice: number; // In paise
	discountPercent?: number;
	freeQuantity?: number;
	batchNumber?: string;
	expiryDate?: Date;
	notes?: string;
}

interface CreatePurchaseInvoiceInput {
	vendorId: string;
	invoiceNumber: string; // Vendor's invoice number
	invoiceDate: Date;
	dueDate: Date;
	purchaseOrderId?: string;
	items: PurchaseInvoiceItemInput[];
	discountPercent?: number;
	otherCharges?: number;
	tdsAmount?: number;
	notes?: string;
	createdBy: string;
	createdByName: string;
}

/**
 * Create a purchase invoice with atomic inventory and ledger updates
 * This is a TRANSACTION that:
 * 1. Creates the purchase invoice document
 * 2. Creates inventory IN movements for each item
 * 3. Updates product stock quantities and cost prices
 * 4. Creates vendor ledger entry
 * 5. Updates vendor balance
 */
export async function createPurchaseInvoice(
	input: CreatePurchaseInvoiceInput
): Promise<CreatePurchaseInvoiceResult> {
	try {
		return await adminDb.runTransaction(async (transaction) => {
			const now = Timestamp.now();
			const invoiceId = adminDb.collection(COLLECTIONS.PURCHASE_INVOICES).doc().id;

			// 1. Get and validate vendor
			const vendorRef = adminDb.collection(COLLECTIONS.VENDORS).doc(input.vendorId);
			const vendorDoc = await transaction.get(vendorRef);

			if (!vendorDoc.exists) {
				throw new Error('Vendor not found');
			}

			const vendor = vendorDoc.data() as Vendor;
			if (vendor.isDeleted) {
				throw new Error('Vendor has been deleted');
			}

			// 2. Generate internal reference number
			const internalNumber = await generateSequenceNumber('purchase_invoice', transaction);

			// 3. Process each item
			const items: PurchaseInvoiceItem[] = [];
			const inventoryMovements: Omit<InventoryMovement, 'id'>[] = [];
			let subtotal = 0;
			let totalQuantity = 0;
			let totalCgst = 0;
			let totalSgst = 0;
			let totalIgst = 0;
			let totalCess = 0;

			const productRefs = input.items.map((item) =>
				adminDb.collection(COLLECTIONS.PRODUCTS).doc(item.productId)
			);
			const productDocs = await Promise.all(productRefs.map((ref) => transaction.get(ref)));

			for (let i = 0; i < input.items.length; i++) {
				const itemInput = input.items[i];
				const productDoc = productDocs[i];

				if (!productDoc.exists) {
					throw new Error(`Product not found: ${itemInput.productId}`);
				}

				const product = productDoc.data() as Product;

				// Calculate amounts
				const quantity = itemInput.quantity;
				const freeQuantity = itemInput.freeQuantity || 0;
				const totalReceivedQty = quantity + freeQuantity;
				const unitPrice = itemInput.unitPrice;
				const lineTotal = quantity * unitPrice;
				const discountPercent = itemInput.discountPercent || 0;
				const discountAmount = Math.round((lineTotal * discountPercent) / 100);
				const taxableAmount = lineTotal - discountAmount;

				// GST calculation
				const taxRate = product.taxRate || 0;
				const halfTaxRate = taxRate / 2;
				const cgstAmount = Math.round((taxableAmount * halfTaxRate) / 100);
				const sgstAmount = Math.round((taxableAmount * halfTaxRate) / 100);
				const igstAmount = 0;
				const cessRate = product.cessRate || 0;
				const cessAmount = Math.round((taxableAmount * cessRate) / 100);

				const totalAmount = taxableAmount + cgstAmount + sgstAmount + cessAmount;

				// Create item
				const item: PurchaseInvoiceItem = {
					id: `${invoiceId}_item_${i + 1}`,
					invoiceId,
					lineNumber: i + 1,
					productId: product.id,
					productSku: product.sku,
					productName: product.name,
					productHsn: product.hsnCode,
					quantity,
					unit: product.primaryUnit,
					freeQuantity,
					batchNumber: itemInput.batchNumber,
					expiryDate: itemInput.expiryDate ? Timestamp.fromDate(itemInput.expiryDate) : undefined,
					unitPrice,
					discountPercent,
					discountAmount,
					taxableAmount,
					taxRate,
					cgstRate: halfTaxRate,
					cgstAmount,
					sgstRate: halfTaxRate,
					sgstAmount,
					igstRate: 0,
					igstAmount,
					cessRate,
					cessAmount,
					totalAmount,
					notes: itemInput.notes
				};

				items.push(item);
				subtotal += lineTotal;
				totalQuantity += quantity;
				totalCgst += cgstAmount;
				totalSgst += sgstAmount;
				totalIgst += igstAmount;
				totalCess += cessAmount;

				// Create inventory movement
				if (product.isStockTracked) {
					const newBalance = product.stock.currentQty + totalReceivedQty;

					// Calculate new average cost (weighted average)
					const oldTotalValue = product.stock.currentQty * product.pricing.costPrice;
					const newTotalValue = oldTotalValue + (totalReceivedQty * unitPrice);
					const newAvgCost = newBalance > 0 ? Math.round(newTotalValue / newBalance) : unitPrice;

					inventoryMovements.push({
						productId: product.id,
						productSku: product.sku,
						productName: product.name,
						type: 'IN',
						quantity: totalReceivedQty,
						unit: product.primaryUnit,
						unitCost: unitPrice,
						totalCost: totalReceivedQty * unitPrice,
						balanceBefore: product.stock.currentQty,
						balanceAfter: newBalance,
						referenceType: 'purchase_invoice',
						referenceId: invoiceId,
						referenceNumber: internalNumber,
						partyType: 'vendor',
						partyId: input.vendorId,
						partyName: vendor.name,
						batchNumber: itemInput.batchNumber,
						expiryDate: itemInput.expiryDate ? Timestamp.fromDate(itemInput.expiryDate) : undefined,
						timestamp: now,
						createdBy: input.createdBy,
						createdByName: input.createdByName
					});

					// Update product stock and cost
					transaction.update(productRefs[i], {
						'stock.currentQty': newBalance,
						'stock.availableQty': newBalance - product.stock.reservedQty,
						'pricing.costPrice': newAvgCost,
						'pricing.lastPurchasePrice': unitPrice,
						'stats.totalPurchasedQty': FieldValue.increment(totalReceivedQty),
						'stats.lastPurchaseDate': now,
						updatedAt: now,
						updatedBy: input.createdBy
					});
				}
			}

			// 4. Calculate invoice totals
			const discountPercent = input.discountPercent || 0;
			const invoiceDiscount = Math.round((subtotal * discountPercent) / 100);
			const taxableAmount = subtotal - invoiceDiscount;
			const otherCharges = input.otherCharges || 0;
			const tdsAmount = input.tdsAmount || 0;
			const taxAmount = totalCgst + totalSgst + totalIgst + totalCess;

			const grandTotalBeforeRound = taxableAmount + taxAmount + otherCharges - tdsAmount;
			const roundOff = Math.round(grandTotalBeforeRound) - grandTotalBeforeRound;
			const grandTotal = Math.round(grandTotalBeforeRound);

			// 5. Create the purchase invoice document
			const invoice: Omit<PurchaseInvoice, 'id'> = {
				invoiceNumber: input.invoiceNumber,
				internalNumber,
				invoiceDate: Timestamp.fromDate(input.invoiceDate),
				dueDate: Timestamp.fromDate(input.dueDate),
				receivedDate: now,
				vendorId: input.vendorId,
				vendorCode: vendor.code,
				vendorName: vendor.name,
				vendorGst: vendor.taxInfo?.gstNumber,
				vendorAddress: vendor.addresses.find((a) => a.isDefault),
				purchaseOrderId: input.purchaseOrderId,
				status: 'posted',
				paymentStatus: 'unpaid',
				itemCount: items.length,
				totalQuantity,
				subtotal,
				discountAmount: invoiceDiscount,
				discountPercent,
				taxableAmount,
				cgstAmount: totalCgst,
				sgstAmount: totalSgst,
				igstAmount: totalIgst,
				cessAmount: totalCess,
				tcsAmount: 0,
				tdsAmount,
				otherCharges,
				roundOff,
				grandTotal,
				paidAmount: 0,
				balanceAmount: grandTotal,
				linkedPayments: [],
				isInventoryPosted: true,
				inventoryPostedAt: now,
				inventoryMovementIds: [],
				isLedgerPosted: true,
				ledgerPostedAt: now,
				debitNoteIds: [],
				totalDebitNoteAmount: 0,
				netAmount: grandTotal,
				notes: input.notes,
				createdAt: now,
				updatedAt: now,
				createdBy: input.createdBy,
				updatedBy: input.createdBy,
				isDeleted: false
			};

			// Write invoice
			const invoiceRef = adminDb.collection(COLLECTIONS.PURCHASE_INVOICES).doc(invoiceId);
			transaction.set(invoiceRef, { ...invoice, id: invoiceId });

			// 6. Write invoice items to subcollection
			for (const item of items) {
				const itemRef = invoiceRef.collection('items').doc(item.id);
				transaction.set(itemRef, item);
			}

			// 7. Write inventory movements
			for (const movement of inventoryMovements) {
				const movementRef = adminDb.collection(COLLECTIONS.INVENTORY_MOVEMENTS).doc();
				transaction.set(movementRef, { ...movement, id: movementRef.id });
			}

			// 8. Create vendor ledger entry (CREDIT - we owe them)
			const newVendorBalance = vendor.currentBalance + grandTotal;

			const ledgerEntry: Omit<VendorLedgerEntry, 'id'> = {
				vendorId: input.vendorId,
				vendorCode: vendor.code,
				vendorName: vendor.name,
				entryDate: Timestamp.fromDate(input.invoiceDate),
				entryNumber: internalNumber,
				debit: 0,
				credit: grandTotal, // We owe vendor this amount
				balanceAfter: newVendorBalance,
				referenceType: 'purchase_invoice',
				referenceId: invoiceId,
				referenceNumber: internalNumber,
				description: `Purchase Invoice ${input.invoiceNumber}`,
				financialYear: getFinancialYear(),
				timestamp: now,
				createdBy: input.createdBy,
				createdByName: input.createdByName,
				isVoided: false
			};

			const ledgerRef = adminDb.collection(COLLECTIONS.VENDOR_LEDGERS).doc();
			transaction.set(ledgerRef, { ...ledgerEntry, id: ledgerRef.id });

			// 9. Update vendor balance and stats
			transaction.update(vendorRef, {
				currentBalance: newVendorBalance,
				'stats.totalPurchases': FieldValue.increment(grandTotal),
				'stats.orderCount': FieldValue.increment(1),
				'stats.lastOrderDate': now,
				updatedAt: now,
				updatedBy: input.createdBy
			});

			return {
				success: true,
				invoiceId,
				internalNumber
			};
		});
	} catch (error) {
		console.error('Create purchase invoice error:', error);
		return {
			success: false,
			error: error instanceof Error ? error.message : 'Failed to create purchase invoice'
		};
	}
}

function getFinancialYear(): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = now.getMonth() + 1;
	const fyStart = month >= 4 ? year : year - 1;
	return `${fyStart}-${(fyStart + 1).toString().slice(-2)}`;
}
