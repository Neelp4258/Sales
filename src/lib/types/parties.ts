// ═══════════════════════════════════════════════════════════════════
// PARTY TYPES (Vendors & Clients)
// Definitions for vendor and client management
// ═══════════════════════════════════════════════════════════════════

import type {
	BaseDocument,
	SoftDeleteFields,
	Address,
	Contact,
	BankDetails,
	TaxInfo,
	PaymentStatus,
	Timestamp
} from './common';

// ─────────────────────────────────────────────────────────────────────
// Vendor Types
// ─────────────────────────────────────────────────────────────────────

export interface Vendor extends BaseDocument, SoftDeleteFields {
	// Basic Info
	code: string; // Unique vendor code (auto-generated)
	name: string;
	tradeName?: string;
	email?: string;
	phone: string;
	website?: string;

	// Classification
	vendorType: VendorType;
	category?: string;
	tags?: string[];

	// Tax & Legal
	taxInfo: TaxInfo;
	msmeNumber?: string;
	msmeCategory?: 'micro' | 'small' | 'medium';

	// Address & Contacts
	addresses: Address[];
	contacts: Contact[];

	// Banking
	bankDetails?: BankDetails;

	// Terms
	paymentTerms: {
		creditDays: number;
		creditLimitAmount: number; // In paise
	};

	// Status & Balance
	isActive: boolean;
	openingBalance: number; // In paise (positive = we owe them)
	currentBalance: number; // In paise (positive = we owe them)

	// Stats (denormalized for quick access)
	stats: {
		totalPurchases: number; // In paise
		totalPayments: number; // In paise
		orderCount: number;
		lastOrderDate?: Timestamp;
		avgOrderValue: number; // In paise
	};

	// Notes
	notes?: string;
}

export type VendorType =
	| 'manufacturer'
	| 'distributor'
	| 'wholesaler'
	| 'retailer'
	| 'service_provider'
	| 'other';

// ─────────────────────────────────────────────────────────────────────
// Client Types
// ─────────────────────────────────────────────────────────────────────

export interface Client extends BaseDocument, SoftDeleteFields {
	// Basic Info
	code: string; // Unique client code (auto-generated)
	name: string;
	tradeName?: string;
	email?: string;
	phone: string;
	website?: string;

	// Classification
	clientType: ClientType;
	category?: string;
	segment?: 'retail' | 'wholesale' | 'corporate' | 'government';
	tags?: string[];
	priceListId?: string; // For customer-specific pricing

	// Tax & Legal
	taxInfo: TaxInfo;

	// Address & Contacts
	addresses: Address[];
	contacts: Contact[];

	// Banking
	bankDetails?: BankDetails;

	// Terms & Credit
	paymentTerms: {
		creditDays: number;
		creditLimitAmount: number; // In paise
	};

	// Status & Balance
	isActive: boolean;
	openingBalance: number; // In paise (positive = they owe us)
	currentBalance: number; // In paise (positive = they owe us)
	creditUtilized: number; // In paise

	// Stats (denormalized)
	stats: {
		totalSales: number; // In paise
		totalReceipts: number; // In paise
		orderCount: number;
		lastOrderDate?: Timestamp;
		avgOrderValue: number; // In paise
	};

	// Aging (denormalized for quick dashboard)
	aging: {
		current: number; // In paise (0-30 days)
		days30: number; // 31-60 days
		days60: number; // 61-90 days
		days90Plus: number; // 90+ days
	};

	// Sales Assignment
	salesPersonId?: string;
	salesPersonName?: string;

	// Source
	leadId?: string; // If converted from lead

	// Notes
	notes?: string;
}

export type ClientType =
	| 'individual'
	| 'business'
	| 'dealer'
	| 'distributor'
	| 'government'
	| 'other';

// ─────────────────────────────────────────────────────────────────────
// Lead Types
// ─────────────────────────────────────────────────────────────────────

export interface Lead extends BaseDocument, SoftDeleteFields {
	// Basic Info
	code: string; // Unique lead code
	companyName?: string;
	contactName: string;
	email?: string;
	phone: string;
	website?: string;

	// Source & Classification
	source: LeadSource;
	sourceDetails?: string;
	industry?: string;
	estimatedValue?: number; // In paise

	// Status
	status: LeadStatus;
	stage: LeadStage;
	priority: 'low' | 'medium' | 'high' | 'critical';

	// Assignment
	assignedToId?: string;
	assignedToName?: string;

	// Address
	address?: Partial<Address>;

	// Requirements
	requirements?: string;
	products?: string[]; // Product categories interested in

	// Follow-up
	nextFollowUpDate?: Timestamp;
	lastContactDate?: Timestamp;

	// Conversion
	convertedToClientId?: string;
	convertedAt?: Timestamp;

	// Notes
	notes?: string;
}

export type LeadSource =
	| 'website'
	| 'referral'
	| 'cold_call'
	| 'exhibition'
	| 'social_media'
	| 'advertisement'
	| 'walk_in'
	| 'email'
	| 'other';

export type LeadStatus =
	| 'new'
	| 'contacted'
	| 'qualified'
	| 'proposal_sent'
	| 'negotiation'
	| 'won'
	| 'lost'
	| 'on_hold';

export type LeadStage =
	| 'awareness'
	| 'interest'
	| 'consideration'
	| 'intent'
	| 'evaluation'
	| 'purchase';

export interface LeadFollowUp {
	id: string;
	leadId: string;
	type: 'call' | 'email' | 'meeting' | 'visit' | 'other';
	scheduledAt: Timestamp;
	completedAt?: Timestamp;
	notes: string;
	outcome?: string;
	nextAction?: string;
	createdBy: string;
	createdAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Party Summary (for lists and quick views)
// ─────────────────────────────────────────────────────────────────────

export interface PartySummary {
	id: string;
	code: string;
	name: string;
	phone: string;
	email?: string;
	city?: string;
	currentBalance: number;
	isActive: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// Form Types (for create/edit)
// ─────────────────────────────────────────────────────────────────────

export interface VendorFormData {
	name: string;
	tradeName?: string;
	email?: string;
	phone: string;
	vendorType: VendorType;
	category?: string;
	gstNumber?: string;
	panNumber?: string;
	addresses: Address[];
	contacts: Contact[];
	creditDays: number;
	creditLimitAmount: number;
	openingBalance: number;
	bankDetails?: BankDetails;
	notes?: string;
}

export interface ClientFormData {
	name: string;
	tradeName?: string;
	email?: string;
	phone: string;
	clientType: ClientType;
	segment?: 'retail' | 'wholesale' | 'corporate' | 'government';
	category?: string;
	gstNumber?: string;
	panNumber?: string;
	addresses: Address[];
	contacts: Contact[];
	creditDays: number;
	creditLimitAmount: number;
	openingBalance: number;
	salesPersonId?: string;
	bankDetails?: BankDetails;
	notes?: string;
}

export interface LeadFormData {
	companyName?: string;
	contactName: string;
	email?: string;
	phone: string;
	source: LeadSource;
	industry?: string;
	estimatedValue?: number;
	priority: 'low' | 'medium' | 'high' | 'critical';
	assignedToId?: string;
	requirements?: string;
	notes?: string;
}
