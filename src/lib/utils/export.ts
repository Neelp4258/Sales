// ═══════════════════════════════════════════════════════════════════
// EXPORT UTILITIES
// Excel and CSV export functions
// ═══════════════════════════════════════════════════════════════════

import * as XLSX from 'xlsx';

interface ExportColumn {
	header: string;
	key: string;
	width?: number;
	formatter?: (value: unknown) => string | number;
}

interface ExportOptions {
	filename: string;
	sheetName?: string;
	columns: ExportColumn[];
}

/**
 * Export data to Excel file
 */
export function exportToExcel<T extends Record<string, unknown>>(
	data: T[],
	options: ExportOptions
): void {
	const { filename, sheetName = 'Sheet1', columns } = options;

	// Transform data according to columns
	const rows = data.map((item) => {
		const row: Record<string, unknown> = {};
		columns.forEach((col) => {
			const value = item[col.key];
			row[col.header] = col.formatter ? col.formatter(value) : value;
		});
		return row;
	});

	// Create worksheet
	const ws = XLSX.utils.json_to_sheet(rows);

	// Set column widths
	ws['!cols'] = columns.map((col) => ({ wch: col.width || 15 }));

	// Create workbook
	const wb = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(wb, ws, sheetName);

	// Generate file and trigger download
	XLSX.writeFile(wb, `${filename}.xlsx`);
}

/**
 * Export data to CSV file
 */
export function exportToCsv<T extends Record<string, unknown>>(
	data: T[],
	options: ExportOptions
): void {
	const { filename, columns } = options;

	// Build CSV content
	const headers = columns.map((col) => col.header).join(',');
	const rows = data.map((item) =>
		columns
			.map((col) => {
				const value = item[col.key];
				const formatted = col.formatter ? col.formatter(value) : value;
				// Escape quotes and wrap in quotes if contains comma
				const str = String(formatted ?? '');
				if (str.includes(',') || str.includes('"') || str.includes('\n')) {
					return `"${str.replace(/"/g, '""')}"`;
				}
				return str;
			})
			.join(',')
	);

	const csv = [headers, ...rows].join('\n');

	// Create blob and trigger download
	const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = `${filename}.csv`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}

/**
 * Format currency for export
 */
export function formatCurrency(paise: unknown): string {
	if (typeof paise !== 'number') return '0.00';
	return (paise / 100).toFixed(2);
}

/**
 * Format date for export
 */
export function formatDate(date: unknown): string {
	if (!date) return '';
	if (typeof date === 'object' && 'toDate' in (date as object)) {
		date = (date as { toDate: () => Date }).toDate();
	}
	if (date instanceof Date) {
		return date.toLocaleDateString('en-IN', {
			day: '2-digit',
			month: 'short',
			year: 'numeric'
		});
	}
	return String(date);
}

/**
 * Common export configurations
 */
export const EXPORT_CONFIGS = {
	salesInvoices: {
		columns: [
			{ header: 'Invoice No', key: 'invoiceNumber', width: 15 },
			{ header: 'Date', key: 'invoiceDate', width: 12, formatter: formatDate },
			{ header: 'Client', key: 'clientName', width: 25 },
			{ header: 'Client Code', key: 'clientCode', width: 12 },
			{ header: 'Subtotal', key: 'subtotal', width: 12, formatter: formatCurrency },
			{ header: 'Tax', key: 'totalTax', width: 10, formatter: formatCurrency },
			{ header: 'Total', key: 'grandTotal', width: 12, formatter: formatCurrency },
			{ header: 'Received', key: 'receivedAmount', width: 12, formatter: formatCurrency },
			{ header: 'Balance', key: 'balanceAmount', width: 12, formatter: formatCurrency },
			{ header: 'Status', key: 'paymentStatus', width: 10 }
		]
	},

	purchaseInvoices: {
		columns: [
			{ header: 'Internal No', key: 'internalNumber', width: 15 },
			{ header: 'Vendor Invoice', key: 'invoiceNumber', width: 15 },
			{ header: 'Date', key: 'invoiceDate', width: 12, formatter: formatDate },
			{ header: 'Vendor', key: 'vendorName', width: 25 },
			{ header: 'Subtotal', key: 'subtotal', width: 12, formatter: formatCurrency },
			{ header: 'Tax', key: 'totalTax', width: 10, formatter: formatCurrency },
			{ header: 'Total', key: 'grandTotal', width: 12, formatter: formatCurrency },
			{ header: 'Paid', key: 'paidAmount', width: 12, formatter: formatCurrency },
			{ header: 'Balance', key: 'balanceAmount', width: 12, formatter: formatCurrency },
			{ header: 'Status', key: 'paymentStatus', width: 10 }
		]
	},

	clients: {
		columns: [
			{ header: 'Code', key: 'code', width: 12 },
			{ header: 'Name', key: 'name', width: 25 },
			{ header: 'Phone', key: 'phone', width: 15 },
			{ header: 'Email', key: 'email', width: 25 },
			{ header: 'City', key: 'city', width: 15 },
			{ header: 'GST', key: 'gstNumber', width: 18 },
			{ header: 'Balance', key: 'currentBalance', width: 12, formatter: formatCurrency },
			{ header: 'Credit Limit', key: 'creditLimit', width: 12, formatter: formatCurrency }
		]
	},

	products: {
		columns: [
			{ header: 'SKU', key: 'sku', width: 15 },
			{ header: 'Name', key: 'name', width: 30 },
			{ header: 'Category', key: 'categoryName', width: 15 },
			{ header: 'HSN', key: 'hsnCode', width: 12 },
			{ header: 'Stock', key: 'currentQty', width: 10 },
			{ header: 'Min Qty', key: 'minQty', width: 10 },
			{ header: 'Cost Price', key: 'costPrice', width: 12, formatter: formatCurrency },
			{ header: 'Selling Price', key: 'sellingPrice', width: 12, formatter: formatCurrency },
			{ header: 'Tax Rate', key: 'taxRate', width: 10 }
		]
	}
};
