// ═══════════════════════════════════════════════════════════════════
// SALES TYPES
// Sales Orders, Sales Invoices, and related types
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
// Sales Order
// ─────────────────────────────────────────────────────────────────────

export interface SalesOrder extends BaseDocument, SoftDeleteFields {
	// Document Info
	orderNumber: string;
	orderDate: Timestamp;
	expectedDeliveryDate?: Timestamp;

	// Client
	clientId: string;
	clientCode: string;
	clientName: string;
	clientGst?: string;
	billingAddress?: Address;
	shippingAddress?: Address;

	// Status
	status: SalesOrderStatus;
	approvedBy?: string;
	approvedAt?: Timestamp;

	// Sales Person
	salesPersonId?: string;
	salesPersonName?: string;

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
	shippingCharges: number;
	roundOff: number;
	grandTotal: number;

	// Fulfillment
	dispatchedQuantity: number;
	pendingQuantity: number;
	isFullyDispatched: boolean;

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
	validUntil?: Timestamp;

	// Lead Reference
	leadId?: string;

	// Notes
	notes?: string;
	internalNotes?: string;
}

export type SalesOrderStatus =
	| 'draft'
	| 'pending_approval'
	| 'approved'
	| 'rejected'
	| 'processing'
	| 'partially_dispatched'
	| 'fully_dispatched'
	| 'cancelled'
	| 'closed';

// ─────────────────────────────────────────────────────────────────────
// Sales Order Item (Subcollection)
// ─────────────────────────────────────────────────────────────────────

export interface SalesOrderItem {
	id: string;
	orderId: string;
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
	dispatchedQuantity: number;
	pendingQuantity: number;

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
// Sales Invoice
// ─────────────────────────────────────────────────────────────────────

export interface SalesInvoice extends BaseDocument, SoftDeleteFields {
	// Document Info
	invoiceNumber: string;
	invoiceDate: Timestamp;
	dueDate: Timestamp;

	// Client
	clientId: string;
	clientCode: string;
	clientName: string;
	clientGst?: string;
	clientPan?: string;
	billingAddress?: Address;
	shippingAddress?: Address;

	// Invoice Type
	invoiceType: 'regular' | 'proforma' | 'export' | 'sez';
	supplyType: 'intrastate' | 'interstate' | 'export';

	// Linked SO (if any)
	salesOrderId?: string;
	salesOrderNumber?: string;

	// Status
	status: SalesInvoiceStatus;
	paymentStatus: PaymentStatus;

	// Sales Person
	salesPersonId?: string;
	salesPersonName?: string;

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
	tcsAmount: number;
	shippingCharges: number;
	otherCharges: number;
	roundOff: number;
	grandTotal: number;

	// Payment Tracking (in paise)
	receivedAmount: number;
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

	// Credit Notes (Returns)
	creditNoteIds?: string[];
	totalCreditNoteAmount: number;
	netAmount: number; // grandTotal - creditNotes

	// E-Invoice (for GST compliance)
	eInvoice?: {
		irn: string; // Invoice Reference Number
		ackNumber: string;
		ackDate: Timestamp;
		qrCode: string;
		signedInvoice: string;
	};

	// E-Way Bill
	eWayBill?: {
		ewbNumber: string;
		ewbDate: Timestamp;
		validUntil: Timestamp;
		vehicleNumber?: string;
		transporterName?: string;
	};

	// Transport
	transport?: {
		mode: 'road' | 'rail' | 'air' | 'ship';
		vehicleNumber?: string;
		transporterName?: string;
		transporterId?: string;
		lrNumber?: string;
		lrDate?: Timestamp;
	};

	// Notes
	notes?: string;
	termsAndConditions?: string;

	// Attachments
	attachments?: {
		name: string;
		url: string;
		type: string;
	}[];
}

export type SalesInvoiceStatus =
	| 'draft'
	| 'pending'
	| 'posted'
	| 'partially_paid'
	| 'paid'
	| 'cancelled'
	| 'disputed';

// ─────────────────────────────────────────────────────────────────────
// Sales Invoice Item (Subcollection)
// ─────────────────────────────────────────────────────────────────────

export interface SalesInvoiceItem {
	id: string;
	invoiceId: string;
	lineNumber: number;

	// Product
	productId: string;
	productSku: string;
	productName: string;
	productHsn: string;
	description?: string;

	// SO Reference
	soItemId?: string;
	soNumber?: string;

	// Quantity & Unit
	quantity: number;
	unit: UnitOfMeasure;
	freeQuantity?: number;

	// Batch/Serial
	batchNumber?: string;
	serialNumbers?: string[];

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
// Credit Note (Sales Return)
// ─────────────────────────────────────────────────────────────────────

export interface CreditNote extends BaseDocument {
	// Document Info
	creditNoteNumber: string;
	creditNoteDate: Timestamp;

	// Client
	clientId: string;
	clientCode: string;
	clientName: string;

	// Original Invoice
	salesInvoiceId: string;
	salesInvoiceNumber: string;

	// Reason
	reason: CreditNoteReason;
	description?: string;

	// Status
	status: 'draft' | 'posted' | 'cancelled';

	// Items
	itemCount: number;

	// Amounts (all in paise)
	subtotal: number;
	taxAmount: number;
	grandTotal: number;

	// Adjustment Method
	adjustmentMethod: 'refund' | 'credit' | 'adjusted';
	refundPaymentId?: string;
	adjustedInvoiceId?: string;

	// Ledger
	isLedgerPosted: boolean;
	ledgerEntryId?: string;

	// Inventory
	isInventoryPosted: boolean;
	inventoryMovementIds?: string[];

	// Notes
	notes?: string;
}

export type CreditNoteReason =
	| 'sales_return'
	| 'quality_issue'
	| 'quantity_short'
	| 'damaged_goods'
	| 'wrong_product'
	| 'price_difference'
	| 'discount_adjustment'
	| 'other';

// ─────────────────────────────────────────────────────────────────────
// Sales Form Types
// ─────────────────────────────────────────────────────────────────────

export interface SalesOrderFormData {
	clientId: string;
	orderDate: Date;
	expectedDeliveryDate?: Date;
	salesPersonId?: string;
	items: SalesOrderItemFormData[];
	discountPercent?: number;
	shippingCharges?: number;
	billingAddressId?: string;
	shippingAddressId?: string;
	paymentTerms?: string;
	notes?: string;
}

export interface SalesOrderItemFormData {
	productId: string;
	quantity: number;
	unitPrice: number;
	discountPercent?: number;
	notes?: string;
}

export interface SalesInvoiceFormData {
	clientId: string;
	invoiceDate: Date;
	dueDate: Date;
	salesOrderId?: string;
	salesPersonId?: string;
	invoiceType: 'regular' | 'proforma' | 'export' | 'sez';
	items: SalesInvoiceItemFormData[];
	discountPercent?: number;
	shippingCharges?: number;
	otherCharges?: number;
	billingAddressId?: string;
	shippingAddressId?: string;
	notes?: string;
	termsAndConditions?: string;
}

export interface SalesInvoiceItemFormData {
	productId: string;
	quantity: number;
	freeQuantity?: number;
	unitPrice: number;
	discountPercent?: number;
	batchNumber?: string;
	notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Sales Summary
// ─────────────────────────────────────────────────────────────────────

export interface SalesSummary {
	totalOrders: number;
	pendingOrders: number;
	totalInvoices: number;
	unpaidInvoices: number;
	totalSalesValue: number; // In paise
	totalReceivables: number; // In paise
	thisMonthSales: number; // In paise
	lastMonthSales: number; // In paise
	todaySales: number; // In paise
}
