// ═══════════════════════════════════════════════════════════════════
// FIRESTORE COLLECTION REFERENCES
// Centralized collection names to prevent typos and enable refactoring
// ═══════════════════════════════════════════════════════════════════

export const COLLECTIONS = {
	// User & Access Management
	USERS: 'users',
	ROLES: 'roles',
	AUDIT_LOGS: 'audit_logs',
	SYSTEM_SETTINGS: 'system_settings',

	// Party Management
	VENDORS: 'vendors',
	CLIENTS: 'clients',
	LEADS: 'leads',

	// Inventory
	PRODUCTS: 'products',
	INVENTORY_MOVEMENTS: 'inventory_movements',
	PRODUCT_CATEGORIES: 'product_categories',

	// Ledgers (Immutable - Append Only)
	VENDOR_LEDGERS: 'vendor_ledgers',
	CLIENT_LEDGERS: 'client_ledgers',

	// Purchase Flow
	PURCHASE_ORDERS: 'purchase_orders',
	PURCHASE_INVOICES: 'purchase_invoices',

	// Sales Flow
	SALES_ORDERS: 'sales_orders',
	SALES_INVOICES: 'sales_invoices',

	// Payments & Credits
	PAYMENTS: 'payments',
	CREDIT_NOTES: 'credit_notes',
	DEBIT_NOTES: 'debit_notes',

	// Reports & Analytics
	REPORTS_SNAPSHOTS: 'reports_snapshots',
	DAILY_SUMMARIES: 'daily_summaries',
	MONTHLY_SUMMARIES: 'monthly_summaries',

	// Sequences (for auto-numbering)
	SEQUENCES: 'sequences'
} as const;

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

// Subcollection paths
export const SUBCOLLECTIONS = {
	// Client addresses
	CLIENT_ADDRESSES: (clientId: string) => `${COLLECTIONS.CLIENTS}/${clientId}/addresses`,

	// Purchase order items
	PO_ITEMS: (poId: string) => `${COLLECTIONS.PURCHASE_ORDERS}/${poId}/items`,

	// Purchase invoice items
	PI_ITEMS: (piId: string) => `${COLLECTIONS.PURCHASE_INVOICES}/${piId}/items`,

	// Sales order items
	SO_ITEMS: (soId: string) => `${COLLECTIONS.SALES_ORDERS}/${soId}/items`,

	// Sales invoice items
	SI_ITEMS: (siId: string) => `${COLLECTIONS.SALES_INVOICES}/${siId}/items`,

	// Lead follow-ups
	LEAD_FOLLOWUPS: (leadId: string) => `${COLLECTIONS.LEADS}/${leadId}/followups`
} as const;
