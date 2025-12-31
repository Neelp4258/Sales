// ═══════════════════════════════════════════════════════════════════
// SALES TRANSACTION SERVICE
// Atomic operations for sales flow with inventory and ledger updates
// ═══════════════════════════════════════════════════════════════════

import { adminDb, FieldValue, Timestamp } from '$lib/firebase/admin';
import { COLLECTIONS } from '$lib/firebase/collections';
import { generateSequenceNumber } from '../sequence';
import type {
	SalesInvoice,
	SalesInvoiceItem,
	SalesInvoiceFormData,
	Client,
	Product,
	InventoryMovement,
	ClientLedgerEntry
} from '$lib/types';

interface CreateSalesInvoiceResult {
	success: boolean;
	invoiceId?: string;
	invoiceNumber?: string;
	error?: string;
}

interface SalesInvoiceItemInput {
	productId: string;
	quantity: number;
	unitPrice: number; // In paise
	discountPercent?: number;
	freeQuantity?: number;
	notes?: string;
}

interface CreateSalesInvoiceInput {
	clientId: string;
	invoiceDate: Date;
	dueDate: Date;
	salesOrderId?: string;
	salesPersonId?: string;
	items: SalesInvoiceItemInput[];
	discountPercent?: number;
	shippingCharges?: number;
	otherCharges?: number;
	notes?: string;
	createdBy: string;
	createdByName: string;
}

/**
 * Create a sales invoice with atomic inventory and ledger updates
 * This is a TRANSACTION that:
 * 1. Creates the sales invoice document
 * 2. Creates inventory OUT movements for each item
 * 3. Updates product stock quantities
 * 4. Creates client ledger entry
 * 5. Updates client balance
 */
export async function createSalesInvoice(
	input: CreateSalesInvoiceInput
): Promise<CreateSalesInvoiceResult> {
	try {
		return await adminDb.runTransaction(async (transaction) => {
			const now = Timestamp.now();
			const invoiceId = adminDb.collection(COLLECTIONS.SALES_INVOICES).doc().id;

			// 1. Get and validate client
			const clientRef = adminDb.collection(COLLECTIONS.CLIENTS).doc(input.clientId);
			const clientDoc = await transaction.get(clientRef);

			if (!clientDoc.exists) {
				throw new Error('Client not found');
			}

			const client = clientDoc.data() as Client;
			if (client.isDeleted) {
				throw new Error('Client has been deleted');
			}

			// 2. Generate invoice number
			const invoiceNumber = await generateSequenceNumber('sales_invoice', transaction);

			// 3. Process each item - validate products and calculate amounts
			const items: SalesInvoiceItem[] = [];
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

				if (!product.isActive || product.isDeleted) {
					throw new Error(`Product is not active: ${product.name}`);
				}

				// Check stock availability
				const requiredQty = itemInput.quantity + (itemInput.freeQuantity || 0);
				if (product.isStockTracked && product.stock.availableQty < requiredQty) {
					throw new Error(
						`Insufficient stock for ${product.name}. Available: ${product.stock.availableQty}, Required: ${requiredQty}`
					);
				}

				// Calculate amounts
				const quantity = itemInput.quantity;
				const unitPrice = itemInput.unitPrice;
				const lineTotal = quantity * unitPrice;
				const discountPercent = itemInput.discountPercent || 0;
				const discountAmount = Math.round((lineTotal * discountPercent) / 100);
				const taxableAmount = lineTotal - discountAmount;

				// GST calculation (simplified - assuming SGST+CGST for intrastate)
				const taxRate = product.taxRate || 0;
				const halfTaxRate = taxRate / 2;
				const cgstAmount = Math.round((taxableAmount * halfTaxRate) / 100);
				const sgstAmount = Math.round((taxableAmount * halfTaxRate) / 100);
				const igstAmount = 0; // For interstate, this would be the full tax
				const cessRate = product.cessRate || 0;
				const cessAmount = Math.round((taxableAmount * cessRate) / 100);

				const totalAmount = taxableAmount + cgstAmount + sgstAmount + cessAmount;

				// Create item
				const item: SalesInvoiceItem = {
					id: `${invoiceId}_item_${i + 1}`,
					invoiceId,
					lineNumber: i + 1,
					productId: product.id,
					productSku: product.sku,
					productName: product.name,
					productHsn: product.hsnCode,
					quantity,
					unit: product.primaryUnit,
					freeQuantity: itemInput.freeQuantity,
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

				// Create inventory movement for this product
				if (product.isStockTracked) {
					const newBalance = product.stock.currentQty - requiredQty;

					inventoryMovements.push({
						productId: product.id,
						productSku: product.sku,
						productName: product.name,
						type: 'OUT',
						quantity: requiredQty,
						unit: product.primaryUnit,
						unitCost: product.pricing.costPrice,
						totalCost: requiredQty * product.pricing.costPrice,
						balanceBefore: product.stock.currentQty,
						balanceAfter: newBalance,
						referenceType: 'sales_invoice',
						referenceId: invoiceId,
						referenceNumber: invoiceNumber,
						partyType: 'client',
						partyId: input.clientId,
						partyName: client.name,
						timestamp: now,
						createdBy: input.createdBy,
						createdByName: input.createdByName
					});

					// Update product stock
					transaction.update(productRefs[i], {
						'stock.currentQty': newBalance,
						'stock.availableQty': newBalance - product.stock.reservedQty,
						'stats.totalSoldQty': FieldValue.increment(requiredQty),
						'stats.lastSaleDate': now,
						updatedAt: now,
						updatedBy: input.createdBy
					});
				}
			}

			// 4. Calculate invoice totals
			const discountPercent = input.discountPercent || 0;
			const invoiceDiscount = Math.round((subtotal * discountPercent) / 100);
			const taxableAmount = subtotal - invoiceDiscount;
			const shippingCharges = input.shippingCharges || 0;
			const otherCharges = input.otherCharges || 0;
			const taxAmount = totalCgst + totalSgst + totalIgst + totalCess;

			const grandTotalBeforeRound = taxableAmount + taxAmount + shippingCharges + otherCharges;
			const roundOff = Math.round(grandTotalBeforeRound) - grandTotalBeforeRound;
			const grandTotal = Math.round(grandTotalBeforeRound);

			// 5. Create the sales invoice document
			const invoice: Omit<SalesInvoice, 'id'> = {
				invoiceNumber,
				invoiceDate: Timestamp.fromDate(input.invoiceDate),
				dueDate: Timestamp.fromDate(input.dueDate),
				clientId: input.clientId,
				clientCode: client.code,
				clientName: client.name,
				clientGst: client.taxInfo?.gstNumber,
				billingAddress: client.addresses.find((a) => a.isDefault),
				shippingAddress: client.addresses.find((a) => a.isDefault),
				invoiceType: 'regular',
				supplyType: 'intrastate',
				salesOrderId: input.salesOrderId,
				salesPersonId: input.salesPersonId,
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
				shippingCharges,
				otherCharges,
				roundOff,
				grandTotal,
				receivedAmount: 0,
				balanceAmount: grandTotal,
				linkedPayments: [],
				isInventoryPosted: true,
				inventoryPostedAt: now,
				inventoryMovementIds: [],
				isLedgerPosted: true,
				ledgerPostedAt: now,
				creditNoteIds: [],
				totalCreditNoteAmount: 0,
				netAmount: grandTotal,
				notes: input.notes,
				createdAt: now,
				updatedAt: now,
				createdBy: input.createdBy,
				updatedBy: input.createdBy,
				isDeleted: false
			};

			// Write invoice
			const invoiceRef = adminDb.collection(COLLECTIONS.SALES_INVOICES).doc(invoiceId);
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
				// Store movement IDs in invoice
				(invoice.inventoryMovementIds as string[]).push(movementRef.id);
			}

			// 8. Create client ledger entry (DEBIT - client owes us)
			const ledgerEntryNumber = await generateSequenceNumber('sales_invoice', transaction);
			const newClientBalance = client.currentBalance + grandTotal;

			const ledgerEntry: Omit<ClientLedgerEntry, 'id'> = {
				clientId: input.clientId,
				clientCode: client.code,
				clientName: client.name,
				entryDate: Timestamp.fromDate(input.invoiceDate),
				entryNumber: ledgerEntryNumber,
				debit: grandTotal, // Client owes us this amount
				credit: 0,
				balanceAfter: newClientBalance,
				referenceType: 'sales_invoice',
				referenceId: invoiceId,
				referenceNumber: invoiceNumber,
				description: `Sales Invoice ${invoiceNumber}`,
				financialYear: getFinancialYear(),
				timestamp: now,
				createdBy: input.createdBy,
				createdByName: input.createdByName,
				isVoided: false
			};

			const ledgerRef = adminDb.collection(COLLECTIONS.CLIENT_LEDGERS).doc();
			transaction.set(ledgerRef, { ...ledgerEntry, id: ledgerRef.id });

			// 9. Update client balance and stats
			transaction.update(clientRef, {
				currentBalance: newClientBalance,
				'stats.totalSales': FieldValue.increment(grandTotal),
				'stats.orderCount': FieldValue.increment(1),
				'stats.lastOrderDate': now,
				updatedAt: now,
				updatedBy: input.createdBy
			});

			return {
				success: true,
				invoiceId,
				invoiceNumber
			};
		});
	} catch (error) {
		console.error('Create sales invoice error:', error);
		return {
			success: false,
			error: error instanceof Error ? error.message : 'Failed to create sales invoice'
		};
	}
}

/**
 * Get current financial year string
 */
function getFinancialYear(): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = now.getMonth() + 1;
	const fyStart = month >= 4 ? year : year - 1;
	return `${fyStart}-${(fyStart + 1).toString().slice(-2)}`;
}
