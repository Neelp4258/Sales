// ═══════════════════════════════════════════════════════════════════
// INVENTORY TYPES
// Product, Stock Movement, and Inventory Management definitions
// ═══════════════════════════════════════════════════════════════════

import type {
	BaseDocument,
	SoftDeleteFields,
	UnitOfMeasure,
	Timestamp
} from './common';

// ─────────────────────────────────────────────────────────────────────
// Product Category
// ─────────────────────────────────────────────────────────────────────

export interface ProductCategory extends BaseDocument {
	name: string;
	code: string;
	description?: string;
	parentId?: string; // For hierarchical categories
	level: number; // 0 = root, 1 = first level, etc.
	path: string[]; // Array of ancestor IDs
	isActive: boolean;
	sortOrder: number;
}

// ─────────────────────────────────────────────────────────────────────
// Product Master
// ─────────────────────────────────────────────────────────────────────

export interface Product extends BaseDocument, SoftDeleteFields {
	// Identification
	sku: string; // Stock Keeping Unit (unique)
	name: string;
	description?: string;
	barcode?: string;
	alternateCode?: string;

	// Classification
	categoryId?: string;
	categoryName?: string;
	brand?: string;
	manufacturer?: string;
	tags?: string[];

	// Tax & HSN
	hsnCode: string; // Harmonized System of Nomenclature
	taxRate: number; // GST percentage (e.g., 18 for 18%)
	cessRate?: number; // Additional cess if applicable

	// Units
	primaryUnit: UnitOfMeasure;
	secondaryUnit?: UnitOfMeasure;
	conversionFactor?: number; // Secondary to Primary (e.g., 12 if 1 box = 12 pcs)

	// Pricing (all in paise)
	pricing: {
		costPrice: number; // Average cost price
		lastPurchasePrice: number;
		sellingPrice: number; // MRP or default selling price
		minSellingPrice?: number; // Minimum allowed (for discount control)
		wholesalePrice?: number;
		dealerPrice?: number;
	};

	// Stock Info (calculated from movements - server-side only)
	stock: {
		currentQty: number;
		reservedQty: number; // For pending orders
		availableQty: number; // current - reserved
		minQty: number; // Reorder level
		maxQty: number; // Maximum stock level
		reorderQty: number; // Suggested reorder quantity
	};

	// Status
	isActive: boolean;
	isSellable: boolean;
	isPurchasable: boolean;
	isStockTracked: boolean;

	// Dimensions & Weight
	dimensions?: {
		length: number;
		width: number;
		height: number;
		unit: 'cm' | 'inch' | 'mm';
	};
	weight?: {
		value: number;
		unit: 'kg' | 'g' | 'lb';
	};

	// Images
	images?: string[];
	primaryImageUrl?: string;

	// Vendor Link
	preferredVendorId?: string;
	preferredVendorName?: string;

	// Stats
	stats: {
		totalSoldQty: number;
		totalPurchasedQty: number;
		lastSaleDate?: Timestamp;
		lastPurchaseDate?: Timestamp;
		avgMonthlySales: number;
	};

	// Notes
	notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Inventory Movement (Immutable Log)
// ─────────────────────────────────────────────────────────────────────

export type MovementType =
	| 'IN'           // Stock received
	| 'OUT'          // Stock issued
	| 'RETURN_IN'    // Sales return
	| 'RETURN_OUT'   // Purchase return
	| 'ADJUSTMENT_PLUS'   // Stock adjustment (increase)
	| 'ADJUSTMENT_MINUS'  // Stock adjustment (decrease)
	| 'TRANSFER_IN'  // Received from transfer
	| 'TRANSFER_OUT' // Sent for transfer
	| 'DAMAGE'       // Stock damaged/expired
	| 'OPENING';     // Opening stock entry

export interface InventoryMovement {
	id: string;

	// Product Reference
	productId: string;
	productSku: string;
	productName: string;

	// Movement Details
	type: MovementType;
	quantity: number; // Always positive
	unit: UnitOfMeasure;

	// Cost (for FIFO tracking)
	unitCost: number; // In paise
	totalCost: number; // In paise

	// Balance After Movement
	balanceBefore: number;
	balanceAfter: number;

	// Reference Document
	referenceType: ReferenceTypeForMovement;
	referenceId: string;
	referenceNumber: string;

	// Party (if applicable)
	partyType?: 'vendor' | 'client';
	partyId?: string;
	partyName?: string;

	// Location (if multi-warehouse)
	warehouseId?: string;
	warehouseName?: string;

	// Batch/Serial (if tracked)
	batchNumber?: string;
	serialNumbers?: string[];
	expiryDate?: Timestamp;

	// Metadata
	notes?: string;
	timestamp: Timestamp;
	createdBy: string;
	createdByName: string;
}

export type ReferenceTypeForMovement =
	| 'purchase_invoice'
	| 'sales_invoice'
	| 'purchase_return'
	| 'sales_return'
	| 'adjustment'
	| 'transfer'
	| 'opening'
	| 'damage'
	| 'manual';

// ─────────────────────────────────────────────────────────────────────
// Stock Adjustment
// ─────────────────────────────────────────────────────────────────────

export interface StockAdjustment extends BaseDocument {
	adjustmentNumber: string;
	adjustmentDate: Timestamp;

	// Reason
	reason: AdjustmentReason;
	description?: string;

	// Status
	status: 'draft' | 'approved' | 'cancelled';
	approvedBy?: string;
	approvedAt?: Timestamp;

	// Items
	items: StockAdjustmentItem[];

	// Totals
	totalItems: number;
	totalValueChange: number; // In paise (positive or negative)

	// Notes
	notes?: string;
}

export interface StockAdjustmentItem {
	productId: string;
	productSku: string;
	productName: string;
	unit: UnitOfMeasure;
	systemQty: number; // What the system shows
	physicalQty: number; // What was actually counted
	differenceQty: number; // physical - system
	unitCost: number; // In paise
	valueDifference: number; // In paise
	reason?: string;
}

export type AdjustmentReason =
	| 'physical_count'
	| 'damaged'
	| 'expired'
	| 'theft'
	| 'found'
	| 'correction'
	| 'other';

// ─────────────────────────────────────────────────────────────────────
// Stock Alert
// ─────────────────────────────────────────────────────────────────────

export interface StockAlert {
	productId: string;
	productSku: string;
	productName: string;
	alertType: 'low_stock' | 'out_of_stock' | 'overstock' | 'expiring_soon';
	currentQty: number;
	threshold: number; // minQty for low, maxQty for overstock
	createdAt: Timestamp;
	isRead: boolean;
	resolvedAt?: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Product Form Types
// ─────────────────────────────────────────────────────────────────────

export interface ProductFormData {
	sku: string;
	name: string;
	description?: string;
	barcode?: string;
	categoryId?: string;
	brand?: string;
	hsnCode: string;
	taxRate: number;
	primaryUnit: UnitOfMeasure;
	costPrice: number; // In rupees for form
	sellingPrice: number;
	minSellingPrice?: number;
	wholesalePrice?: number;
	dealerPrice?: number;
	minQty: number;
	maxQty: number;
	reorderQty: number;
	isActive: boolean;
	isSellable: boolean;
	isPurchasable: boolean;
	isStockTracked: boolean;
	preferredVendorId?: string;
	notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Stock Summary (for dashboard/reports)
// ─────────────────────────────────────────────────────────────────────

export interface StockSummary {
	totalProducts: number;
	activeProducts: number;
	lowStockCount: number;
	outOfStockCount: number;
	totalStockValue: number; // In paise
	categories: {
		categoryId: string;
		categoryName: string;
		productCount: number;
		stockValue: number;
	}[];
}

// ─────────────────────────────────────────────────────────────────────
// Product Search Result
// ─────────────────────────────────────────────────────────────────────

export interface ProductSearchResult {
	id: string;
	sku: string;
	name: string;
	brand?: string;
	categoryName?: string;
	currentQty: number;
	availableQty: number;
	sellingPrice: number;
	costPrice: number;
	taxRate: number;
	unit: UnitOfMeasure;
}
