// ═══════════════════════════════════════════════════════════════════
// COMMON TYPES
// Shared type definitions used across the ERP system
// ═══════════════════════════════════════════════════════════════════

import type { Timestamp as FirestoreTimestamp } from 'firebase/firestore';

// ─────────────────────────────────────────────────────────────────────
// Base Types
// ─────────────────────────────────────────────────────────────────────

export type Timestamp = FirestoreTimestamp;

export interface BaseDocument {
	id: string;
	createdAt: Timestamp;
	updatedAt: Timestamp;
	createdBy: string; // userId
	updatedBy: string; // userId
}

export interface SoftDeleteFields {
	isDeleted: boolean;
	deletedAt?: Timestamp;
	deletedBy?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Address Types
// ─────────────────────────────────────────────────────────────────────

export interface Address {
	id: string;
	label: string; // e.g., "Main Office", "Warehouse", "Billing"
	addressLine1: string;
	addressLine2?: string;
	city: string;
	state: string;
	pincode: string;
	country: string;
	isDefault: boolean;
	gstNumber?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Contact Types
// ─────────────────────────────────────────────────────────────────────

export interface Contact {
	id: string;
	name: string;
	phone: string;
	email?: string;
	designation?: string;
	isPrimary: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// Bank Details
// ─────────────────────────────────────────────────────────────────────

export interface BankDetails {
	accountName: string;
	accountNumber: string;
	bankName: string;
	branchName: string;
	ifscCode: string;
	accountType: 'current' | 'savings';
}

// ─────────────────────────────────────────────────────────────────────
// Tax Information
// ─────────────────────────────────────────────────────────────────────

export interface TaxInfo {
	gstNumber?: string;
	gstType?: 'regular' | 'composition' | 'unregistered' | 'consumer';
	panNumber?: string;
	tanNumber?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Money Types (Store in paise/cents for precision)
// ─────────────────────────────────────────────────────────────────────

export interface Money {
	amount: number; // In smallest unit (paise for INR)
	currency: string; // ISO currency code
}

// Helper function to convert for display
export function formatMoney(paise: number, currency = 'INR'): string {
	const rupees = paise / 100;
	return new Intl.NumberFormat('en-IN', {
		style: 'currency',
		currency,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(rupees);
}

export function toPaise(rupees: number): number {
	return Math.round(rupees * 100);
}

export function toRupees(paise: number): number {
	return paise / 100;
}

// ─────────────────────────────────────────────────────────────────────
// Pagination & Filtering
// ─────────────────────────────────────────────────────────────────────

export interface PaginationParams {
	pageSize: number;
	lastDocId?: string;
	sortBy?: string;
	sortDirection?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
	items: T[];
	hasMore: boolean;
	lastDocId?: string;
	totalCount?: number;
}

export interface DateRange {
	startDate: Timestamp;
	endDate: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Status Types
// ─────────────────────────────────────────────────────────────────────

export type DocumentStatus =
	| 'draft'
	| 'pending'
	| 'approved'
	| 'rejected'
	| 'cancelled'
	| 'completed';

export type PaymentStatus =
	| 'unpaid'
	| 'partial'
	| 'paid'
	| 'overdue';

// ─────────────────────────────────────────────────────────────────────
// Reference Types (for linking documents)
// ─────────────────────────────────────────────────────────────────────

export type ReferenceType =
	| 'purchase_order'
	| 'purchase_invoice'
	| 'sales_order'
	| 'sales_invoice'
	| 'payment'
	| 'credit_note'
	| 'debit_note'
	| 'adjustment'
	| 'opening_balance';

export interface DocumentReference {
	type: ReferenceType;
	id: string;
	number: string; // Human-readable document number
}

// ─────────────────────────────────────────────────────────────────────
// Unit of Measure
// ─────────────────────────────────────────────────────────────────────

export type UnitOfMeasure =
	| 'PCS'   // Pieces
	| 'NOS'   // Numbers
	| 'KG'    // Kilogram
	| 'GM'    // Gram
	| 'LTR'   // Liter
	| 'ML'    // Milliliter
	| 'MTR'   // Meter
	| 'CM'    // Centimeter
	| 'MM'    // Millimeter
	| 'SQM'   // Square Meter
	| 'SQFT'  // Square Feet
	| 'BOX'   // Box
	| 'CTN'   // Carton
	| 'PKT'   // Packet
	| 'SET'   // Set
	| 'BAG'   // Bag
	| 'ROLL' // Roll
	| 'PAIR'; // Pair

// ─────────────────────────────────────────────────────────────────────
// API Response Types
// ─────────────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
	success: boolean;
	data?: T;
	error?: {
		code: string;
		message: string;
		details?: unknown;
	};
}

export interface ValidationError {
	field: string;
	message: string;
}

// ─────────────────────────────────────────────────────────────────────
// Search & Filter Types
// ─────────────────────────────────────────────────────────────────────

export interface SearchParams {
	query: string;
	fields: string[];
	limit?: number;
}

export interface FilterOption {
	value: string | number | boolean;
	label: string;
	count?: number;
}
