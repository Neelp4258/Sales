// ═══════════════════════════════════════════════════════════════════
// REPORTS & ANALYTICS TYPES
// Report definitions and analytics data structures
// ═══════════════════════════════════════════════════════════════════

import type { Timestamp } from './common';

// ─────────────────────────────────────────────────────────────────────
// Report Request Types
// ─────────────────────────────────────────────────────────────────────

export interface ReportDateRange {
	startDate: Timestamp;
	endDate: Timestamp;
	financialYear?: string;
}

export interface ReportFilters {
	dateRange: ReportDateRange;
	vendorIds?: string[];
	clientIds?: string[];
	productIds?: string[];
	categoryIds?: string[];
	salesPersonIds?: string[];
	warehouseIds?: string[];
	status?: string[];
	paymentStatus?: string[];
}

// ─────────────────────────────────────────────────────────────────────
// Sales Register
// ─────────────────────────────────────────────────────────────────────

export interface SalesRegisterEntry {
	invoiceId: string;
	invoiceNumber: string;
	invoiceDate: Timestamp;
	clientId: string;
	clientCode: string;
	clientName: string;
	clientGst?: string;
	supplyType: 'intrastate' | 'interstate' | 'export';
	taxableAmount: number;
	cgstAmount: number;
	sgstAmount: number;
	igstAmount: number;
	cessAmount: number;
	totalTax: number;
	grandTotal: number;
	paymentStatus: string;
	salesPersonName?: string;
}

export interface SalesRegisterReport {
	filters: ReportFilters;
	entries: SalesRegisterEntry[];
	totals: {
		taxableAmount: number;
		cgstAmount: number;
		sgstAmount: number;
		igstAmount: number;
		cessAmount: number;
		totalTax: number;
		grandTotal: number;
	};
	generatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Purchase Register
// ─────────────────────────────────────────────────────────────────────

export interface PurchaseRegisterEntry {
	invoiceId: string;
	invoiceNumber: string;
	internalNumber: string;
	invoiceDate: Timestamp;
	vendorId: string;
	vendorCode: string;
	vendorName: string;
	vendorGst?: string;
	taxableAmount: number;
	cgstAmount: number;
	sgstAmount: number;
	igstAmount: number;
	cessAmount: number;
	totalTax: number;
	grandTotal: number;
	paymentStatus: string;
}

export interface PurchaseRegisterReport {
	filters: ReportFilters;
	entries: PurchaseRegisterEntry[];
	totals: {
		taxableAmount: number;
		cgstAmount: number;
		sgstAmount: number;
		igstAmount: number;
		cessAmount: number;
		totalTax: number;
		grandTotal: number;
	};
	generatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Stock Reports
// ─────────────────────────────────────────────────────────────────────

export interface StockSummaryEntry {
	productId: string;
	productSku: string;
	productName: string;
	categoryName?: string;
	unit: string;
	openingQty: number;
	purchasedQty: number;
	soldQty: number;
	adjustedQty: number;
	closingQty: number;
	avgCost: number;
	stockValue: number;
	minQty: number;
	status: 'ok' | 'low' | 'out_of_stock' | 'overstock';
}

export interface StockSummaryReport {
	asOfDate: Timestamp;
	entries: StockSummaryEntry[];
	totals: {
		totalProducts: number;
		totalStockValue: number;
		lowStockCount: number;
		outOfStockCount: number;
	};
	generatedAt: Timestamp;
}

export interface StockMovementReportEntry {
	date: Timestamp;
	movementId: string;
	type: string;
	referenceNumber: string;
	partyName?: string;
	quantityIn: number;
	quantityOut: number;
	balance: number;
	unitCost: number;
	value: number;
}

export interface StockMovementReport {
	productId: string;
	productSku: string;
	productName: string;
	dateRange: ReportDateRange;
	openingBalance: number;
	closingBalance: number;
	entries: StockMovementReportEntry[];
	generatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Outstanding Reports
// ─────────────────────────────────────────────────────────────────────

export interface ReceivablesAgingEntry {
	clientId: string;
	clientCode: string;
	clientName: string;
	phone?: string;
	creditDays: number;
	creditLimit: number;
	currentBalance: number;
	current: number;
	days1to30: number;
	days31to60: number;
	days61to90: number;
	days90Plus: number;
	oldestInvoiceDate?: Timestamp;
}

export interface ReceivablesAgingReport {
	asOfDate: Timestamp;
	entries: ReceivablesAgingEntry[];
	totals: {
		totalOutstanding: number;
		current: number;
		days1to30: number;
		days31to60: number;
		days61to90: number;
		days90Plus: number;
	};
	generatedAt: Timestamp;
}

export interface PayablesAgingEntry {
	vendorId: string;
	vendorCode: string;
	vendorName: string;
	phone?: string;
	creditDays: number;
	currentBalance: number;
	current: number;
	days1to30: number;
	days31to60: number;
	days61to90: number;
	days90Plus: number;
	oldestInvoiceDate?: Timestamp;
}

export interface PayablesAgingReport {
	asOfDate: Timestamp;
	entries: PayablesAgingEntry[];
	totals: {
		totalOutstanding: number;
		current: number;
		days1to30: number;
		days31to60: number;
		days61to90: number;
		days90Plus: number;
	};
	generatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Product Profitability
// ─────────────────────────────────────────────────────────────────────

export interface ProductProfitEntry {
	productId: string;
	productSku: string;
	productName: string;
	categoryName?: string;
	quantitySold: number;
	salesValue: number;
	costValue: number;
	grossProfit: number;
	profitMargin: number; // Percentage
}

export interface ProductProfitReport {
	dateRange: ReportDateRange;
	entries: ProductProfitEntry[];
	totals: {
		totalQuantity: number;
		totalSales: number;
		totalCost: number;
		totalProfit: number;
		overallMargin: number;
	};
	generatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Daily/Monthly Summaries (Pre-aggregated)
// ─────────────────────────────────────────────────────────────────────

export interface DailySummary {
	id: string;
	date: string; // YYYY-MM-DD
	timestamp: Timestamp;

	// Sales
	salesCount: number;
	salesValue: number;
	salesTax: number;

	// Purchases
	purchaseCount: number;
	purchaseValue: number;
	purchaseTax: number;

	// Receipts & Payments
	receiptsCount: number;
	receiptsValue: number;
	paymentsCount: number;
	paymentsValue: number;

	// Inventory
	stockMovementsIn: number;
	stockMovementsOut: number;
	stockValueChange: number;

	// New Parties
	newClients: number;
	newLeads: number;

	// Performance
	topProducts: { productId: string; name: string; quantity: number; value: number }[];
	topClients: { clientId: string; name: string; value: number }[];
}

export interface MonthlySummary {
	id: string;
	yearMonth: string; // YYYY-MM
	financialYear: string;
	timestamp: Timestamp;

	// Sales
	salesCount: number;
	salesValue: number;
	salesTax: number;
	salesGrowth?: number; // vs previous month

	// Purchases
	purchaseCount: number;
	purchaseValue: number;
	purchaseTax: number;

	// Receipts & Payments
	receiptsValue: number;
	paymentsValue: number;
	cashFlow: number;

	// Outstanding
	openingReceivables: number;
	closingReceivables: number;
	openingPayables: number;
	closingPayables: number;

	// Inventory
	openingStockValue: number;
	closingStockValue: number;

	// Gross Profit
	grossProfit: number;
	profitMargin: number;

	// Category Breakdown
	salesByCategory: { categoryId: string; name: string; value: number }[];
	purchasesByCategory: { categoryId: string; name: string; value: number }[];
}

// ─────────────────────────────────────────────────────────────────────
// Dashboard Metrics
// ─────────────────────────────────────────────────────────────────────

export interface DashboardMetrics {
	// Today
	todaySales: number;
	todayReceipts: number;
	todayPurchases: number;
	todayPayments: number;

	// This Month
	monthSales: number;
	monthReceipts: number;
	monthPurchases: number;
	monthPayments: number;

	// Outstanding
	totalReceivables: number;
	totalPayables: number;
	overdueReceivables: number;
	overduePayables: number;

	// Stock
	totalStockValue: number;
	lowStockCount: number;
	outOfStockCount: number;

	// Leads
	openLeads: number;
	hotLeads: number;

	// Changes vs Previous Period
	salesChange: number;
	purchaseChange: number;
	receivablesChange: number;
	payablesChange: number;

	// Last Updated
	updatedAt: Timestamp;
}

// ─────────────────────────────────────────────────────────────────────
// Report Export Options
// ─────────────────────────────────────────────────────────────────────

export interface ExportOptions {
	format: 'pdf' | 'excel' | 'csv';
	orientation?: 'portrait' | 'landscape';
	paperSize?: 'a4' | 'letter' | 'legal';
	includeHeaders?: boolean;
	dateFormat?: string;
	currencySymbol?: string;
	groupBy?: string;
}

// ─────────────────────────────────────────────────────────────────────
// Report Snapshot (for scheduled reports)
// ─────────────────────────────────────────────────────────────────────

export interface ReportSnapshot {
	id: string;
	reportType: string;
	reportName: string;
	filters: ReportFilters;
	data: unknown;
	generatedAt: Timestamp;
	generatedBy: string;
	expiresAt?: Timestamp;
	downloadUrl?: string;
	format: 'json' | 'pdf' | 'excel';
}
