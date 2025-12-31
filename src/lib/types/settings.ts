// ═══════════════════════════════════════════════════════════════════
// SETTINGS TYPES
// System settings, company profile, and configuration types
// ═══════════════════════════════════════════════════════════════════

import type { Address, BankDetails, Timestamp } from './common';

// ─────────────────────────────────────────────────────────────────────
// Company Profile
// ─────────────────────────────────────────────────────────────────────

export interface CompanyProfile {
	id: string;

	// Basic Info
	name: string;
	tradeName?: string;
	tagline?: string;
	description?: string;

	// Branding
	logoUrl?: string;
	faviconUrl?: string;
	primaryColor?: string;
	secondaryColor?: string;

	// Contact
	email: string;
	phone: string;
	alternatePhone?: string;
	website?: string;

	// Address
	address: Address;

	// Tax & Legal
	gstNumber?: string;
	gstType?: 'regular' | 'composition' | 'unregistered';
	panNumber?: string;
	tanNumber?: string;
	cinNumber?: string;
	msmeNumber?: string;
	msmeCategory?: 'micro' | 'small' | 'medium';

	// Banking
	bankDetails?: BankDetails[];

	// Signatures
	authorizedSignatory?: string;
	signatureImageUrl?: string;

	// Documents
	gstCertificateUrl?: string;
	panCardUrl?: string;
	incorporationCertUrl?: string;

	// Social Media
	socialMedia?: {
		facebook?: string;
		twitter?: string;
		linkedin?: string;
		instagram?: string;
	};

	// Metadata
	updatedAt: Timestamp;
	updatedBy: string;
}

// ─────────────────────────────────────────────────────────────────────
// System Settings
// ─────────────────────────────────────────────────────────────────────

export interface SystemSettings {
	id: string;

	// General
	general: {
		timezone: string;
		dateFormat: string;
		timeFormat: '12h' | '24h';
		currency: string;
		currencySymbol: string;
		currencyPosition: 'before' | 'after';
		decimalPlaces: number;
		language: string;
	};

	// Financial Year
	financialYear: {
		currentYear: string; // e.g., "2024-25"
		startMonth: number; // 1-12 (typically 4 for April in India)
		isLocked: boolean;
		lockedUntil?: Timestamp;
	};

	// Invoice Settings
	invoice: {
		prefix: string; // e.g., "INV-"
		startNumber: number;
		currentNumber: number;
		suffix?: string;
		showLogo: boolean;
		showSignature: boolean;
		showTerms: boolean;
		defaultTerms: string;
		defaultPaymentTerms: number; // Days
		footerText?: string;
	};

	// Purchase Order Settings
	purchaseOrder: {
		prefix: string;
		startNumber: number;
		currentNumber: number;
		requireApproval: boolean;
		approvalThreshold: number; // Amount above which approval needed
	};

	// Sales Order Settings
	salesOrder: {
		prefix: string;
		startNumber: number;
		currentNumber: number;
		requireApproval: boolean;
		approvalThreshold: number;
		defaultValidityDays: number;
	};

	// Payment Settings
	payment: {
		receiptPrefix: string;
		paymentPrefix: string;
		currentReceiptNumber: number;
		currentPaymentNumber: number;
	};

	// Tax Settings
	tax: {
		enableGST: boolean;
		defaultTaxRate: number;
		enableTCS: boolean;
		tcsThreshold: number;
		enableTDS: boolean;
		roundOffTax: boolean;
		enableCess: boolean;
	};

	// Inventory Settings
	inventory: {
		enableBatchTracking: boolean;
		enableSerialTracking: boolean;
		enableExpiryTracking: boolean;
		allowNegativeStock: boolean;
		lowStockAlertThreshold: number;
		valuationMethod: 'fifo' | 'lifo' | 'weighted_average';
		autoAdjustCost: boolean;
	};

	// Lead Settings
	lead: {
		prefix: string;
		startNumber: number;
		currentNumber: number;
		defaultFollowUpDays: number;
		autoAssign: boolean;
		stages: string[];
	};

	// Notification Settings
	notifications: {
		emailEnabled: boolean;
		smsEnabled: boolean;
		pushEnabled: boolean;
		lowStockAlert: boolean;
		paymentDueAlert: boolean;
		paymentDueAlertDays: number;
		newLeadAlert: boolean;
		dailySummaryEmail: boolean;
		summaryEmailTime: string;
	};

	// Backup Settings
	backup: {
		autoBackupEnabled: boolean;
		backupFrequency: 'daily' | 'weekly' | 'monthly';
		backupTime: string;
		retentionDays: number;
		lastBackupAt?: Timestamp;
	};

	// Metadata
	updatedAt: Timestamp;
	updatedBy: string;
}

// ─────────────────────────────────────────────────────────────────────
// Sequence Document (for auto-numbering)
// ─────────────────────────────────────────────────────────────────────

export interface Sequence {
	id: string; // e.g., "sales_invoice", "purchase_order"
	prefix: string;
	suffix?: string;
	currentNumber: number;
	padLength: number;
	financialYear?: string;
	lastGeneratedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Tax Rate Configuration
// ─────────────────────────────────────────────────────────────────────

export interface TaxRate {
	id: string;
	name: string;
	rate: number; // Percentage
	cgstRate: number;
	sgstRate: number;
	igstRate: number;
	cessRate: number;
	hsnCodes?: string[]; // Associated HSN codes
	description?: string;
	isActive: boolean;
	isDefault: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// Price List
// ─────────────────────────────────────────────────────────────────────

export interface PriceList {
	id: string;
	name: string;
	description?: string;
	type: 'percentage' | 'fixed';
	adjustment: number; // Percentage off/up or fixed amount
	adjustmentType: 'discount' | 'markup';
	isActive: boolean;
	validFrom?: Timestamp;
	validUntil?: Timestamp;
	appliesTo?: 'all' | 'category' | 'product';
	categoryIds?: string[];
	productIds?: string[];
	customerIds?: string[]; // Specific customers
	minimumQuantity?: number;
	createdAt: Timestamp;
	updatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Terms & Conditions Templates
// ─────────────────────────────────────────────────────────────────────

export interface TermsTemplate {
	id: string;
	name: string;
	type: 'sales' | 'purchase' | 'quotation' | 'general';
	content: string;
	isDefault: boolean;
	isActive: boolean;
	createdAt: Timestamp;
	updatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Email Templates
// ─────────────────────────────────────────────────────────────────────

export interface EmailTemplate {
	id: string;
	name: string;
	type: 'invoice' | 'payment_reminder' | 'order_confirmation' | 'welcome' | 'custom';
	subject: string;
	body: string;
	isDefault: boolean;
	isActive: boolean;
	variables: string[]; // Available placeholders
	createdAt: Timestamp;
	updatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Form Types
// ─────────────────────────────────────────────────────────────────────

export interface CompanyProfileFormData {
	name: string;
	tradeName?: string;
	tagline?: string;
	email: string;
	phone: string;
	website?: string;
	gstNumber?: string;
	panNumber?: string;
	address: {
		addressLine1: string;
		addressLine2?: string;
		city: string;
		state: string;
		pincode: string;
		country: string;
	};
	bankDetails?: {
		accountName: string;
		accountNumber: string;
		bankName: string;
		branchName: string;
		ifscCode: string;
		accountType: 'current' | 'savings';
	};
}

export interface InvoiceSettingsFormData {
	prefix: string;
	startNumber: number;
	showLogo: boolean;
	showSignature: boolean;
	showTerms: boolean;
	defaultTerms: string;
	defaultPaymentTerms: number;
	footerText?: string;
}

export interface TaxSettingsFormData {
	enableGST: boolean;
	defaultTaxRate: number;
	enableTCS: boolean;
	tcsThreshold: number;
	enableTDS: boolean;
	roundOffTax: boolean;
}

export interface InventorySettingsFormData {
	enableBatchTracking: boolean;
	enableSerialTracking: boolean;
	enableExpiryTracking: boolean;
	allowNegativeStock: boolean;
	lowStockAlertThreshold: number;
	valuationMethod: 'fifo' | 'lifo' | 'weighted_average';
}
