// ═══════════════════════════════════════════════════════════════════
// PAYMENT TYPES
// Payment receipts, payments made, and related types
// ═══════════════════════════════════════════════════════════════════

import type { BaseDocument, Timestamp } from './common';

// ─────────────────────────────────────────────────────────────────────
// Payment Mode
// ─────────────────────────────────────────────────────────────────────

export type PaymentMode =
	| 'cash'
	| 'bank_transfer'
	| 'cheque'
	| 'upi'
	| 'card'
	| 'neft'
	| 'rtgs'
	| 'imps'
	| 'demand_draft'
	| 'credit_adjustment'
	| 'other';

// ─────────────────────────────────────────────────────────────────────
// Base Payment
// ─────────────────────────────────────────────────────────────────────

interface BasePayment extends BaseDocument {
	// Document Info
	paymentNumber: string;
	paymentDate: Timestamp;

	// Amount (in paise)
	amount: number;
	tdsAmount?: number;
	netAmount: number;

	// Mode & Details
	paymentMode: PaymentMode;
	referenceNumber?: string; // Cheque no, transaction ID, etc.

	// Bank Details (if applicable)
	bankDetails?: {
		bankName: string;
		accountNumber?: string;
		chequeNumber?: string;
		chequeDate?: Timestamp;
		transactionId?: string;
	};

	// Status
	status: PaymentStatus;
	voidedAt?: Timestamp;
	voidedBy?: string;
	voidReason?: string;

	// Allocation
	allocations: PaymentAllocation[];
	allocatedAmount: number;
	unallocatedAmount: number;

	// Ledger
	isLedgerPosted: boolean;
	ledgerEntryId?: string;

	// Notes
	notes?: string;
}

export type PaymentStatus = 'pending' | 'completed' | 'bounced' | 'voided' | 'cancelled';

// ─────────────────────────────────────────────────────────────────────
// Payment Allocation
// ─────────────────────────────────────────────────────────────────────

export interface PaymentAllocation {
	id: string;
	invoiceId: string;
	invoiceNumber: string;
	invoiceDate: Timestamp;
	invoiceAmount: number; // In paise
	allocatedAmount: number; // In paise
	allocatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Payment Received (from Clients)
// ─────────────────────────────────────────────────────────────────────

export interface PaymentReceived extends BasePayment {
	paymentType: 'receipt';

	// Client
	clientId: string;
	clientCode: string;
	clientName: string;

	// Advance Handling
	isAdvance: boolean;
	advanceBalance?: number; // Remaining advance amount
}

// ─────────────────────────────────────────────────────────────────────
// Payment Made (to Vendors)
// ─────────────────────────────────────────────────────────────────────

export interface PaymentMade extends BasePayment {
	paymentType: 'payment';

	// Vendor
	vendorId: string;
	vendorCode: string;
	vendorName: string;

	// Advance Handling
	isAdvance: boolean;
	advanceBalance?: number;
}

// ─────────────────────────────────────────────────────────────────────
// Unified Payment Type
// ─────────────────────────────────────────────────────────────────────

export type Payment = PaymentReceived | PaymentMade;

// ─────────────────────────────────────────────────────────────────────
// Payment Form Types
// ─────────────────────────────────────────────────────────────────────

export interface PaymentReceivedFormData {
	clientId: string;
	paymentDate: Date;
	amount: number; // In rupees
	tdsAmount?: number;
	paymentMode: PaymentMode;
	referenceNumber?: string;
	bankName?: string;
	chequeNumber?: string;
	chequeDate?: Date;
	transactionId?: string;
	isAdvance: boolean;
	allocations?: {
		invoiceId: string;
		amount: number;
	}[];
	notes?: string;
}

export interface PaymentMadeFormData {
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
	allocations?: {
		invoiceId: string;
		amount: number;
	}[];
	notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Outstanding Invoice (for payment allocation)
// ─────────────────────────────────────────────────────────────────────

export interface OutstandingInvoice {
	invoiceId: string;
	invoiceNumber: string;
	invoiceDate: Timestamp;
	dueDate: Timestamp;
	grandTotal: number; // In paise
	paidAmount: number;
	balanceAmount: number;
	daysOverdue: number;
	isOverdue: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// Payment Summary
// ─────────────────────────────────────────────────────────────────────

export interface PaymentSummary {
	// Receipts
	totalReceiptsToday: number;
	totalReceiptsThisMonth: number;
	totalReceiptsThisYear: number;

	// Payments
	totalPaymentsToday: number;
	totalPaymentsThisMonth: number;
	totalPaymentsThisYear: number;

	// Pending
	pendingCheques: number;
	bouncedCheques: number;

	// By Mode
	receiptsByMode: { mode: PaymentMode; amount: number; count: number }[];
	paymentsByMode: { mode: PaymentMode; amount: number; count: number }[];
}

// ─────────────────────────────────────────────────────────────────────
// Cheque Management
// ─────────────────────────────────────────────────────────────────────

export interface ChequeEntry {
	id: string;
	paymentId: string;
	paymentNumber: string;
	partyType: 'client' | 'vendor';
	partyId: string;
	partyName: string;
	chequeNumber: string;
	chequeDate: Timestamp;
	bankName: string;
	amount: number;
	status: 'pending' | 'deposited' | 'cleared' | 'bounced' | 'cancelled';
	depositDate?: Timestamp;
	clearanceDate?: Timestamp;
	bounceDate?: Timestamp;
	bounceReason?: string;
	notes?: string;
}
