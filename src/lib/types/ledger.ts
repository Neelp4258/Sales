// ═══════════════════════════════════════════════════════════════════
// LEDGER TYPES
// Immutable ledger entries for accounting accuracy
// ═══════════════════════════════════════════════════════════════════

import type { Timestamp, ReferenceType, DocumentReference } from './common';

// ─────────────────────────────────────────────────────────────────────
// Base Ledger Entry (Immutable - Append Only)
// ─────────────────────────────────────────────────────────────────────

export interface BaseLedgerEntry {
	id: string;

	// Entry Details
	entryDate: Timestamp;
	entryNumber: string; // Sequential for auditing

	// Financial (all in paise)
	debit: number; // Money going out (we pay / they owe us less)
	credit: number; // Money coming in (we receive / we owe them less)
	balanceAfter: number; // Running balance after this entry

	// Reference Document
	referenceType: LedgerReferenceType;
	referenceId: string;
	referenceNumber: string;

	// Description
	description: string;
	narration?: string;

	// Financial Year
	financialYear: string; // e.g., "2024-25"

	// Metadata
	timestamp: Timestamp;
	createdBy: string;
	createdByName: string;

	// Voiding (for corrections - original entry remains, new void entry created)
	isVoided: boolean;
	voidedAt?: Timestamp;
	voidedBy?: string;
	voidReason?: string;
	voidingEntryId?: string; // The entry that voids this one
	voidedEntryId?: string; // The entry this one voids (if this is a voiding entry)
}

// ─────────────────────────────────────────────────────────────────────
// Vendor Ledger Entry
// ─────────────────────────────────────────────────────────────────────

export interface VendorLedgerEntry extends BaseLedgerEntry {
	// Party Reference
	vendorId: string;
	vendorCode: string;
	vendorName: string;

	// Balance conventions for Vendor:
	// Positive balance = We OWE them (credit balance)
	// Negative balance = They OWE us (debit balance, e.g., advance payment)
	//
	// DEBIT entries (reduce our liability):
	// - Payment made to vendor
	// - Purchase return (debit note to vendor)
	// - Opening balance if they owe us
	//
	// CREDIT entries (increase our liability):
	// - Purchase invoice
	// - Opening balance if we owe them
}

// ─────────────────────────────────────────────────────────────────────
// Client Ledger Entry
// ─────────────────────────────────────────────────────────────────────

export interface ClientLedgerEntry extends BaseLedgerEntry {
	// Party Reference
	clientId: string;
	clientCode: string;
	clientName: string;

	// Balance conventions for Client:
	// Positive balance = They OWE us (debit balance)
	// Negative balance = We OWE them (credit balance, e.g., advance received)
	//
	// DEBIT entries (increase receivable):
	// - Sales invoice
	// - Opening balance if they owe us
	//
	// CREDIT entries (reduce receivable):
	// - Payment received
	// - Sales return (credit note)
	// - Opening balance if we owe them
}

// ─────────────────────────────────────────────────────────────────────
// Ledger Reference Types
// ─────────────────────────────────────────────────────────────────────

export type LedgerReferenceType =
	| 'opening_balance'
	| 'purchase_invoice'
	| 'purchase_return'
	| 'payment_made'
	| 'advance_to_vendor'
	| 'sales_invoice'
	| 'sales_return'
	| 'payment_received'
	| 'advance_from_client'
	| 'credit_note'
	| 'debit_note'
	| 'journal_entry'
	| 'void_entry'
	| 'adjustment';

// ─────────────────────────────────────────────────────────────────────
// Ledger Summary (for quick balance access)
// ─────────────────────────────────────────────────────────────────────

export interface LedgerSummary {
	partyId: string;
	partyType: 'vendor' | 'client';
	openingBalance: number; // In paise
	currentBalance: number; // In paise
	totalDebit: number; // In paise
	totalCredit: number; // In paise
	lastEntryDate?: Timestamp;
	entryCount: number;
}

// ─────────────────────────────────────────────────────────────────────
// Ledger Statement Request
// ─────────────────────────────────────────────────────────────────────

export interface LedgerStatementRequest {
	partyType: 'vendor' | 'client';
	partyId: string;
	startDate?: Timestamp;
	endDate?: Timestamp;
	financialYear?: string;
	includeVoided?: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// Ledger Statement Response
// ─────────────────────────────────────────────────────────────────────

export interface LedgerStatement {
	partyId: string;
	partyCode: string;
	partyName: string;
	partyType: 'vendor' | 'client';

	// Date Range
	startDate: Timestamp;
	endDate: Timestamp;

	// Opening & Closing
	openingBalance: number;
	closingBalance: number;

	// Totals
	totalDebit: number;
	totalCredit: number;

	// Entries
	entries: (VendorLedgerEntry | ClientLedgerEntry)[];

	// Generation Info
	generatedAt: Timestamp;
	generatedBy: string;
}

// ─────────────────────────────────────────────────────────────────────
// Outstanding Report Entry
// ─────────────────────────────────────────────────────────────────────

export interface OutstandingEntry {
	partyId: string;
	partyCode: string;
	partyName: string;
	phone?: string;
	email?: string;
	currentBalance: number; // In paise
	creditLimit: number; // In paise
	creditDays: number;

	// Aging buckets (in paise)
	current: number; // Not yet due
	overdue1to30: number;
	overdue31to60: number;
	overdue61to90: number;
	overdue90Plus: number;

	// Oldest invoice info
	oldestInvoiceDate?: Timestamp;
	oldestInvoiceNumber?: string;
	oldestInvoiceAmount?: number;
}

// ─────────────────────────────────────────────────────────────────────
// Aging Configuration
// ─────────────────────────────────────────────────────────────────────

export interface AgingBucket {
	label: string;
	minDays: number;
	maxDays: number | null; // null = no upper limit
}

export const DEFAULT_AGING_BUCKETS: AgingBucket[] = [
	{ label: 'Current', minDays: 0, maxDays: 0 },
	{ label: '1-30 Days', minDays: 1, maxDays: 30 },
	{ label: '31-60 Days', minDays: 31, maxDays: 60 },
	{ label: '61-90 Days', minDays: 61, maxDays: 90 },
	{ label: '90+ Days', minDays: 91, maxDays: null }
];

// ─────────────────────────────────────────────────────────────────────
// Ledger Entry Creation Request
// ─────────────────────────────────────────────────────────────────────

export interface CreateLedgerEntryRequest {
	partyType: 'vendor' | 'client';
	partyId: string;
	entryDate: Date;
	debit: number; // In paise
	credit: number; // In paise
	referenceType: LedgerReferenceType;
	referenceId: string;
	referenceNumber: string;
	description: string;
	narration?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Void Entry Request
// ─────────────────────────────────────────────────────────────────────

export interface VoidLedgerEntryRequest {
	entryId: string;
	partyType: 'vendor' | 'client';
	reason: string;
}
