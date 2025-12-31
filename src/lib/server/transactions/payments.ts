// ═══════════════════════════════════════════════════════════════════
// PAYMENT TRANSACTION SERVICE
// Atomic operations for payment receipts and payments made
// ═══════════════════════════════════════════════════════════════════

import { adminDb, FieldValue, Timestamp } from '$lib/firebase/admin';
import { COLLECTIONS } from '$lib/firebase/collections';
import { generateSequenceNumber } from '../sequence';
import type {
	PaymentReceived,
	PaymentMade,
	PaymentMode,
	PaymentAllocation,
	Client,
	Vendor,
	SalesInvoice,
	PurchaseInvoice,
	ClientLedgerEntry,
	VendorLedgerEntry
} from '$lib/types';

// ─────────────────────────────────────────────────────────────────────
// Payment Received (from Clients)
// ─────────────────────────────────────────────────────────────────────

interface ReceivePaymentInput {
	clientId: string;
	paymentDate: Date;
	amount: number; // In paise
	tdsAmount?: number;
	paymentMode: PaymentMode;
	referenceNumber?: string;
	bankName?: string;
	chequeNumber?: string;
	chequeDate?: Date;
	transactionId?: string;
	isAdvance: boolean;
	allocations?: { invoiceId: string; amount: number }[];
	notes?: string;
	createdBy: string;
	createdByName: string;
}

interface ReceivePaymentResult {
	success: boolean;
	paymentId?: string;
	paymentNumber?: string;
	error?: string;
}

export async function receivePayment(input: ReceivePaymentInput): Promise<ReceivePaymentResult> {
	try {
		return await adminDb.runTransaction(async (transaction) => {
			const now = Timestamp.now();
			const paymentId = adminDb.collection(COLLECTIONS.PAYMENTS).doc().id;

			// 1. Get and validate client
			const clientRef = adminDb.collection(COLLECTIONS.CLIENTS).doc(input.clientId);
			const clientDoc = await transaction.get(clientRef);

			if (!clientDoc.exists) {
				throw new Error('Client not found');
			}

			const client = clientDoc.data() as Client;

			// 2. Generate payment number
			const paymentNumber = await generateSequenceNumber('payment_receipt', transaction);

			// 3. Calculate net amount
			const tdsAmount = input.tdsAmount || 0;
			const netAmount = input.amount - tdsAmount;

			// 4. Process allocations if provided
			const allocations: PaymentAllocation[] = [];
			let allocatedAmount = 0;

			if (input.allocations && input.allocations.length > 0) {
				for (const alloc of input.allocations) {
					const invoiceRef = adminDb.collection(COLLECTIONS.SALES_INVOICES).doc(alloc.invoiceId);
					const invoiceDoc = await transaction.get(invoiceRef);

					if (!invoiceDoc.exists) {
						throw new Error(`Invoice not found: ${alloc.invoiceId}`);
					}

					const invoice = invoiceDoc.data() as SalesInvoice;

					if (alloc.amount > invoice.balanceAmount) {
						throw new Error(
							`Allocation amount (${alloc.amount}) exceeds invoice balance (${invoice.balanceAmount}) for ${invoice.invoiceNumber}`
						);
					}

					// Create allocation
					allocations.push({
						id: `${paymentId}_alloc_${allocations.length + 1}`,
						invoiceId: alloc.invoiceId,
						invoiceNumber: invoice.invoiceNumber,
						invoiceDate: invoice.invoiceDate,
						invoiceAmount: invoice.grandTotal,
						allocatedAmount: alloc.amount,
						allocatedAt: now
					});

					allocatedAmount += alloc.amount;

					// Update invoice payment status
					const newReceivedAmount = invoice.receivedAmount + alloc.amount;
					const newBalanceAmount = invoice.grandTotal - newReceivedAmount;
					const newPaymentStatus =
						newBalanceAmount === 0 ? 'paid' : newReceivedAmount > 0 ? 'partial' : 'unpaid';

					transaction.update(invoiceRef, {
						receivedAmount: newReceivedAmount,
						balanceAmount: newBalanceAmount,
						paymentStatus: newPaymentStatus,
						linkedPayments: FieldValue.arrayUnion({
							paymentId,
							paymentNumber,
							paymentDate: Timestamp.fromDate(input.paymentDate),
							amount: alloc.amount,
							mode: input.paymentMode
						}),
						updatedAt: now,
						updatedBy: input.createdBy
					});
				}
			}

			const unallocatedAmount = netAmount - allocatedAmount;

			// 5. Create payment document
			const payment: Omit<PaymentReceived, 'id'> = {
				paymentType: 'receipt',
				paymentNumber,
				paymentDate: Timestamp.fromDate(input.paymentDate),
				clientId: input.clientId,
				clientCode: client.code,
				clientName: client.name,
				amount: input.amount,
				tdsAmount,
				netAmount,
				paymentMode: input.paymentMode,
				referenceNumber: input.referenceNumber,
				bankDetails: input.bankName
					? {
							bankName: input.bankName,
							chequeNumber: input.chequeNumber,
							chequeDate: input.chequeDate ? Timestamp.fromDate(input.chequeDate) : undefined,
							transactionId: input.transactionId
					  }
					: undefined,
				status: 'completed',
				allocations,
				allocatedAmount,
				unallocatedAmount,
				isAdvance: input.isAdvance || unallocatedAmount > 0,
				advanceBalance: unallocatedAmount > 0 ? unallocatedAmount : undefined,
				isLedgerPosted: true,
				notes: input.notes,
				createdAt: now,
				updatedAt: now,
				createdBy: input.createdBy,
				updatedBy: input.createdBy
			};

			const paymentRef = adminDb.collection(COLLECTIONS.PAYMENTS).doc(paymentId);
			transaction.set(paymentRef, { ...payment, id: paymentId });

			// 6. Create client ledger entry (CREDIT - reduces what they owe)
			const newClientBalance = client.currentBalance - netAmount;

			const ledgerEntry: Omit<ClientLedgerEntry, 'id'> = {
				clientId: input.clientId,
				clientCode: client.code,
				clientName: client.name,
				entryDate: Timestamp.fromDate(input.paymentDate),
				entryNumber: paymentNumber,
				debit: 0,
				credit: netAmount,
				balanceAfter: newClientBalance,
				referenceType: 'payment_received',
				referenceId: paymentId,
				referenceNumber: paymentNumber,
				description: `Payment Received ${paymentNumber}`,
				financialYear: getFinancialYear(),
				timestamp: now,
				createdBy: input.createdBy,
				createdByName: input.createdByName,
				isVoided: false
			};

			const ledgerRef = adminDb.collection(COLLECTIONS.CLIENT_LEDGERS).doc();
			transaction.set(ledgerRef, { ...ledgerEntry, id: ledgerRef.id });

			// 7. Update client balance
			transaction.update(clientRef, {
				currentBalance: newClientBalance,
				'stats.totalReceipts': FieldValue.increment(netAmount),
				updatedAt: now,
				updatedBy: input.createdBy
			});

			return {
				success: true,
				paymentId,
				paymentNumber
			};
		});
	} catch (error) {
		console.error('Receive payment error:', error);
		return {
			success: false,
			error: error instanceof Error ? error.message : 'Failed to receive payment'
		};
	}
}

// ─────────────────────────────────────────────────────────────────────
// Payment Made (to Vendors)
// ─────────────────────────────────────────────────────────────────────

interface MakePaymentInput {
	vendorId: string;
	paymentDate: Date;
	amount: number;
	tdsAmount?: number;
	paymentMode: PaymentMode;
	referenceNumber?: string;
	bankName?: string;
	chequeNumber?: string;
	chequeDate?: Date;
	transactionId?: string;
	isAdvance: boolean;
	allocations?: { invoiceId: string; amount: number }[];
	notes?: string;
	createdBy: string;
	createdByName: string;
}

interface MakePaymentResult {
	success: boolean;
	paymentId?: string;
	paymentNumber?: string;
	error?: string;
}

export async function makePayment(input: MakePaymentInput): Promise<MakePaymentResult> {
	try {
		return await adminDb.runTransaction(async (transaction) => {
			const now = Timestamp.now();
			const paymentId = adminDb.collection(COLLECTIONS.PAYMENTS).doc().id;

			// 1. Get and validate vendor
			const vendorRef = adminDb.collection(COLLECTIONS.VENDORS).doc(input.vendorId);
			const vendorDoc = await transaction.get(vendorRef);

			if (!vendorDoc.exists) {
				throw new Error('Vendor not found');
			}

			const vendor = vendorDoc.data() as Vendor;

			// 2. Generate payment number
			const paymentNumber = await generateSequenceNumber('payment_made', transaction);

			// 3. Calculate net amount
			const tdsAmount = input.tdsAmount || 0;
			const netAmount = input.amount - tdsAmount;

			// 4. Process allocations
			const allocations: PaymentAllocation[] = [];
			let allocatedAmount = 0;

			if (input.allocations && input.allocations.length > 0) {
				for (const alloc of input.allocations) {
					const invoiceRef = adminDb.collection(COLLECTIONS.PURCHASE_INVOICES).doc(alloc.invoiceId);
					const invoiceDoc = await transaction.get(invoiceRef);

					if (!invoiceDoc.exists) {
						throw new Error(`Invoice not found: ${alloc.invoiceId}`);
					}

					const invoice = invoiceDoc.data() as PurchaseInvoice;

					if (alloc.amount > invoice.balanceAmount) {
						throw new Error(
							`Allocation exceeds balance for ${invoice.invoiceNumber}`
						);
					}

					allocations.push({
						id: `${paymentId}_alloc_${allocations.length + 1}`,
						invoiceId: alloc.invoiceId,
						invoiceNumber: invoice.invoiceNumber,
						invoiceDate: invoice.invoiceDate,
						invoiceAmount: invoice.grandTotal,
						allocatedAmount: alloc.amount,
						allocatedAt: now
					});

					allocatedAmount += alloc.amount;

					// Update invoice
					const newPaidAmount = invoice.paidAmount + alloc.amount;
					const newBalanceAmount = invoice.grandTotal - newPaidAmount;
					const newPaymentStatus =
						newBalanceAmount === 0 ? 'paid' : newPaidAmount > 0 ? 'partial' : 'unpaid';

					transaction.update(invoiceRef, {
						paidAmount: newPaidAmount,
						balanceAmount: newBalanceAmount,
						paymentStatus: newPaymentStatus,
						linkedPayments: FieldValue.arrayUnion({
							paymentId,
							paymentNumber,
							paymentDate: Timestamp.fromDate(input.paymentDate),
							amount: alloc.amount,
							mode: input.paymentMode
						}),
						updatedAt: now,
						updatedBy: input.createdBy
					});
				}
			}

			const unallocatedAmount = netAmount - allocatedAmount;

			// 5. Create payment document
			const payment: Omit<PaymentMade, 'id'> = {
				paymentType: 'payment',
				paymentNumber,
				paymentDate: Timestamp.fromDate(input.paymentDate),
				vendorId: input.vendorId,
				vendorCode: vendor.code,
				vendorName: vendor.name,
				amount: input.amount,
				tdsAmount,
				netAmount,
				paymentMode: input.paymentMode,
				referenceNumber: input.referenceNumber,
				bankDetails: input.bankName
					? {
							bankName: input.bankName,
							chequeNumber: input.chequeNumber,
							chequeDate: input.chequeDate ? Timestamp.fromDate(input.chequeDate) : undefined,
							transactionId: input.transactionId
					  }
					: undefined,
				status: 'completed',
				allocations,
				allocatedAmount,
				unallocatedAmount,
				isAdvance: input.isAdvance || unallocatedAmount > 0,
				advanceBalance: unallocatedAmount > 0 ? unallocatedAmount : undefined,
				isLedgerPosted: true,
				notes: input.notes,
				createdAt: now,
				updatedAt: now,
				createdBy: input.createdBy,
				updatedBy: input.createdBy
			};

			const paymentRef = adminDb.collection(COLLECTIONS.PAYMENTS).doc(paymentId);
			transaction.set(paymentRef, { ...payment, id: paymentId });

			// 6. Create vendor ledger entry (DEBIT - reduces what we owe)
			const newVendorBalance = vendor.currentBalance - netAmount;

			const ledgerEntry: Omit<VendorLedgerEntry, 'id'> = {
				vendorId: input.vendorId,
				vendorCode: vendor.code,
				vendorName: vendor.name,
				entryDate: Timestamp.fromDate(input.paymentDate),
				entryNumber: paymentNumber,
				debit: netAmount,
				credit: 0,
				balanceAfter: newVendorBalance,
				referenceType: 'payment_made',
				referenceId: paymentId,
				referenceNumber: paymentNumber,
				description: `Payment Made ${paymentNumber}`,
				financialYear: getFinancialYear(),
				timestamp: now,
				createdBy: input.createdBy,
				createdByName: input.createdByName,
				isVoided: false
			};

			const ledgerRef = adminDb.collection(COLLECTIONS.VENDOR_LEDGERS).doc();
			transaction.set(ledgerRef, { ...ledgerEntry, id: ledgerRef.id });

			// 7. Update vendor balance
			transaction.update(vendorRef, {
				currentBalance: newVendorBalance,
				'stats.totalPayments': FieldValue.increment(netAmount),
				updatedAt: now,
				updatedBy: input.createdBy
			});

			return {
				success: true,
				paymentId,
				paymentNumber
			};
		});
	} catch (error) {
		console.error('Make payment error:', error);
		return {
			success: false,
			error: error instanceof Error ? error.message : 'Failed to make payment'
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
