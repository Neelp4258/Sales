// ═══════════════════════════════════════════════════════════════════
// PURCHASE TYPES
// Purchase Orders, Purchase Invoices, and related types
// ═══════════════════════════════════════════════════════════════════

import type {
	BaseDocument,
	SoftDeleteFields,
	Address,
	PaymentStatus,
	DocumentStatus,
	UnitOfMeasure,
	Timestamp
} from './common';

// ─────────────────────────────────────────────────────────────────────
// Purchase Order
// ─────────────────────────────────────────────────────────────────────

export interface PurchaseOrder extends BaseDocument, SoftDeleteFields {
	// Document Info
	poNumber: string; // Auto-generated
	poDate: Timestamp;
	expectedDeliveryDate?: Timestamp;

	// Vendor
	vendorId: string;
	vendorCode: string;
	vendorName: string;
	vendorGst?: string;
	vendorAddress?: Address;

	// Status
	status: PurchaseOrderStatus;
	approvedBy?: string;
	approvedAt?: Timestamp;
	rejectedBy?: string;
	rejectedAt?: Timestamp;
	rejectionReason?: string;

	// Items (denormalized summary)
	itemCount: number;
	totalQuantity: number;

	// Amounts (all in paise)
	subtotal: number;
	discountAmount: number;
	discountPercent?: number;
	taxableAmount: number;
	cgstAmount: number;
	sgstAmount: number;
	igstAmount: number;
	cessAmount: number;
	roundOff: number;
	grandTotal: number;

	// Fulfillment Tracking
	receivedQuantity: number;
	pendingQuantity: number;
	isFullyReceived: boolean;

	// Linked Invoices
	linkedInvoices: {
		invoiceId: string;
		invoiceNumber: string;
		invoiceDate: Timestamp;
		amount: number;
	}[];

	// Terms
	paymentTerms?: string;
	deliveryTerms?: string;
	warrantyTerms?: string;

	// Notes
	notes?: string;
	internalNotes?: string;

	// Attachments
	attachments?: {
		name: string;
		url: string;
		type: string;
		size: number;
	}[];
}

export type PurchaseOrderStatus =
	| 'draft'
	| 'pending_approval'
	| 'approved'
	| 'rejected'
	| 'partially_received'
	| 'fully_received'
	| 'cancelled'
	| 'closed';

// ─────────────────────────────────────────────────────────────────────
// Purchase Order Item (Subcollection)
// ─────────────────────────────────────────────────────────────────────

export interface PurchaseOrderItem {
	id: string;
	poId: string;
	lineNumber: number;

	// Product
	productId: string;
	productSku: string;
	productName: string;
	productHsn: string;
	description?: string;

	// Quantity & Unit
	quantity: number;
	unit: UnitOfMeasure;
	receivedQuantity: number;
	pendingQuantity: number;

	// Pricing (all in paise)
	unitPrice: number;
	discountPercent: number;
	discountAmount: number;
	taxableAmount: number;
	taxRate: number;
	cgstRate: number;
	cgstAmount: number;
	sgstRate: number;
	sgstAmount: number;
	igstRate: number;
	igstAmount: number;
	cessRate: number;
	cessAmount: number;
	totalAmount: number;

	// Notes
	notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Purchase Invoice
// ─────────────────────────────────────────────────────────────────────

export interface PurchaseInvoice extends BaseDocument, SoftDeleteFields {
	// Document Info
	invoiceNumber: string; // Vendor's invoice number
	internalNumber: string; // Our reference number
	invoiceDate: Timestamp;
	dueDate: Timestamp;
	receivedDate: Timestamp;

	// Vendor
	vendorId: string;
	vendorCode: string;
	vendorName: string;
	vendorGst?: string;
	vendorAddress?: Address;

	// Linked PO (if any)
	purchaseOrderId?: string;
	purchaseOrderNumber?: string;

	// Status
	status: PurchaseInvoiceStatus;
	paymentStatus: PaymentStatus;

	// Items Summary
	itemCount: number;
	totalQuantity: number;

	// Amounts (all in paise)
	subtotal: number;
	discountAmount: number;
	discountPercent?: number;
	taxableAmount: number;
	cgstAmount: number;
	sgstAmount: number;
	igstAmount: number;
	cessAmount: number;
	tcsAmount: number; // Tax Collected at Source
	tdsAmount: number; // Tax Deducted at Source
	otherCharges: number;
	roundOff: number;
	grandTotal: number;

	// Payment Tracking (in paise)
	paidAmount: number;
	balanceAmount: number;

	// Linked Payments
	linkedPayments: {
		paymentId: string;
		paymentNumber: string;
		paymentDate: Timestamp;
		amount: number;
		mode: string;
	}[];

	// Inventory Posted
	isInventoryPosted: boolean;
	inventoryPostedAt?: Timestamp;
	inventoryMovementIds?: string[];

	// Ledger Posted
	isLedgerPosted: boolean;
	ledgerPostedAt?: Timestamp;
	ledgerEntryId?: string;

	// Debit Notes (Returns)
	debitNoteIds?: string[];
	totalDebitNoteAmount: number;
	netAmount: number; // grandTotal - debitNotes

	// Notes
	notes?: string;
	internalNotes?: string;

	// Attachments
	attachments?: {
		name: string;
		url: string;
		type: string;
		size: number;
	}[];
}

export type PurchaseInvoiceStatus =
	| 'draft'
	| 'pending'
	| 'posted'
	| 'partially_paid'
	| 'paid'
	| 'cancelled'
	| 'disputed';

// ─────────────────────────────────────────────────────────────────────
// Purchase Invoice Item (Subcollection)
// ─────────────────────────────────────────────────────────────────────

export interface PurchaseInvoiceItem {
	id: string;
	invoiceId: string;
	lineNumber: number;

	// Product
	productId: string;
	productSku: string;
	productName: string;
	productHsn: string;
	description?: string;

	// PO Reference
	poItemId?: string;
	poNumber?: string;

	// Quantity & Unit
	quantity: number;
	unit: UnitOfMeasure;
	freeQuantity?: number; // Bonus/free items

	// Batch/Serial
	batchNumber?: string;
	serialNumbers?: string[];
	manufacturingDate?: Timestamp;
	expiryDate?: Timestamp;

	// Pricing (all in paise)
	unitPrice: number;
	mrp?: number;
	discountPercent: number;
	discountAmount: number;
	taxableAmount: number;
	taxRate: number;
	cgstRate: number;
	cgstAmount: number;
	sgstRate: number;
	sgstAmount: number;
	igstRate: number;
	igstAmount: number;
	cessRate: number;
	cessAmount: number;
	totalAmount: number;

	// Notes
	notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Purchase Return / Debit Note
// ─────────────────────────────────────────────────────────────────────

export interface DebitNote extends BaseDocument {
	// Document Info
	debitNoteNumber: string;
	debitNoteDate: Timestamp;

	// Vendor
	vendorId: string;
	vendorCode: string;
	vendorName: string;

	// Original Invoice
	purchaseInvoiceId: string;
	purchaseInvoiceNumber: string;

	// Reason
	reason: DebitNoteReason;
	description?: string;

	// Status
	status: 'draft' | 'posted' | 'cancelled';

	// Items
	itemCount: number;

	// Amounts (all in paise)
	subtotal: number;
	taxAmount: number;
	grandTotal: number;

	// Ledger
	isLedgerPosted: boolean;
	ledgerEntryId?: string;

	// Inventory
	isInventoryPosted: boolean;
	inventoryMovementIds?: string[];

	// Notes
	notes?: string;
}

export type DebitNoteReason =
	| 'quality_issue'
	| 'quantity_short'
	| 'damaged_goods'
	| 'wrong_product'
	| 'price_difference'
	| 'other';

// ─────────────────────────────────────────────────────────────────────
// Purchase Form Types
// ─────────────────────────────────────────────────────────────────────

export interface PurchaseOrderFormData {
	vendorId: string;
	poDate: Date;
	expectedDeliveryDate?: Date;
	items: PurchaseOrderItemFormData[];
	discountPercent?: number;
	paymentTerms?: string;
	deliveryTerms?: string;
	notes?: string;
}

export interface PurchaseOrderItemFormData {
	productId: string;
	quantity: number;
	unitPrice: number; // In rupees
	discountPercent?: number;
	notes?: string;
}

export interface PurchaseInvoiceFormData {
	vendorId: string;
	invoiceNumber: string;
	invoiceDate: Date;
	dueDate: Date;
	purchaseOrderId?: string;
	items: PurchaseInvoiceItemFormData[];
	discountPercent?: number;
	otherCharges?: number;
	tdsAmount?: number;
	notes?: string;
}

export interface PurchaseInvoiceItemFormData {
	productId: string;
	quantity: number;
	freeQuantity?: number;
	unitPrice: number;
	discountPercent?: number;
	batchNumber?: string;
	expiryDate?: Date;
	notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Purchase Summary
// ─────────────────────────────────────────────────────────────────────

export interface PurchaseSummary {
	totalOrders: number;
	pendingOrders: number;
	totalInvoices: number;
	unpaidInvoices: number;
	totalPurchaseValue: number; // In paise
	totalOutstanding: number; // In paise
	thisMonthPurchases: number; // In paise
	lastMonthPurchases: number; // In paise
}
