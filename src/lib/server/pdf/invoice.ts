// ═══════════════════════════════════════════════════════════════════
// INVOICE PDF GENERATOR
// Server-side PDF generation for sales invoices
// ═══════════════════════════════════════════════════════════════════

import PdfPrinter from 'pdfmake';
import type { TDocumentDefinitions, Content, ContentTable } from 'pdfmake/interfaces';
import { adminDb } from '$lib/firebase/admin';
import { COLLECTIONS } from '$lib/firebase/collections';
import { toRupees, formatMoney } from '$lib/types/common';
import type { SalesInvoice, SalesInvoiceItem, CompanyProfile } from '$lib/types';

// Font definitions for pdfmake
const fonts = {
	Roboto: {
		normal: 'node_modules/pdfmake/build/vfs_fonts.js',
		bold: 'node_modules/pdfmake/build/vfs_fonts.js',
		italics: 'node_modules/pdfmake/build/vfs_fonts.js',
		bolditalics: 'node_modules/pdfmake/build/vfs_fonts.js'
	}
};

interface InvoicePdfData {
	invoice: SalesInvoice;
	items: SalesInvoiceItem[];
	company: CompanyProfile;
}

/**
 * Generate PDF for a sales invoice
 */
export async function generateInvoicePdf(invoiceId: string): Promise<Buffer> {
	// Fetch invoice data
	const invoiceDoc = await adminDb.collection(COLLECTIONS.SALES_INVOICES).doc(invoiceId).get();

	if (!invoiceDoc.exists) {
		throw new Error('Invoice not found');
	}

	const invoice = invoiceDoc.data() as SalesInvoice;

	// Fetch invoice items
	const itemsSnapshot = await adminDb
		.collection(COLLECTIONS.SALES_INVOICES)
		.doc(invoiceId)
		.collection('items')
		.orderBy('lineNumber')
		.get();

	const items = itemsSnapshot.docs.map((doc) => doc.data() as SalesInvoiceItem);

	// Fetch company profile
	const companyDoc = await adminDb.collection(COLLECTIONS.SYSTEM_SETTINGS).doc('company').get();
	const company = companyDoc.exists ? (companyDoc.data() as CompanyProfile) : getDefaultCompany();

	// Generate PDF document definition
	const docDefinition = createInvoiceDocDefinition({ invoice, items, company });

	// Create PDF
	const printer = new PdfPrinter(fonts);
	const pdfDoc = printer.createPdfKitDocument(docDefinition);

	return new Promise((resolve, reject) => {
		const chunks: Buffer[] = [];
		pdfDoc.on('data', (chunk: Buffer) => chunks.push(chunk));
		pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
		pdfDoc.on('error', reject);
		pdfDoc.end();
	});
}

function getDefaultCompany(): CompanyProfile {
	return {
		id: 'company',
		name: 'Your Company Name',
		email: 'info@company.com',
		phone: '1234567890',
		address: {
			id: 'main',
			label: 'Main',
			addressLine1: 'Company Address',
			city: 'City',
			state: 'State',
			pincode: '000000',
			country: 'India',
			isDefault: true
		}
	} as CompanyProfile;
}

function createInvoiceDocDefinition(data: InvoicePdfData): TDocumentDefinitions {
	const { invoice, items, company } = data;

	const invoiceDate = invoice.invoiceDate.toDate().toLocaleDateString('en-IN', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	});

	const dueDate = invoice.dueDate.toDate().toLocaleDateString('en-IN', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	});

	// Build items table
	const itemsTableBody: Content[][] = [
		// Header row
		[
			{ text: '#', style: 'tableHeader' },
			{ text: 'Item & Description', style: 'tableHeader' },
			{ text: 'HSN', style: 'tableHeader' },
			{ text: 'Qty', style: 'tableHeader', alignment: 'right' },
			{ text: 'Rate', style: 'tableHeader', alignment: 'right' },
			{ text: 'Tax', style: 'tableHeader', alignment: 'right' },
			{ text: 'Amount', style: 'tableHeader', alignment: 'right' }
		]
	];

	// Item rows
	items.forEach((item, index) => {
		itemsTableBody.push([
			{ text: (index + 1).toString(), style: 'tableCell' },
			{
				text: [
					{ text: item.productName + '\n', bold: true },
					{ text: item.productSku, fontSize: 8, color: '#666666' }
				],
				style: 'tableCell'
			},
			{ text: item.productHsn, style: 'tableCell' },
			{ text: item.quantity.toString(), style: 'tableCell', alignment: 'right' },
			{ text: formatAmount(item.unitPrice), style: 'tableCell', alignment: 'right' },
			{
				text: `${item.taxRate}%\n(${formatAmount(item.cgstAmount + item.sgstAmount)})`,
				style: 'tableCell',
				alignment: 'right',
				fontSize: 8
			},
			{ text: formatAmount(item.totalAmount), style: 'tableCell', alignment: 'right' }
		]);
	});

	const docDefinition: TDocumentDefinitions = {
		pageSize: 'A4',
		pageMargins: [40, 40, 40, 60],

		content: [
			// Header
			{
				columns: [
					{
						width: '*',
						stack: [
							{ text: company.name, style: 'companyName' },
							{ text: company.address?.addressLine1 || '', style: 'companyAddress' },
							{
								text: `${company.address?.city || ''}, ${company.address?.state || ''} - ${company.address?.pincode || ''}`,
								style: 'companyAddress'
							},
							{ text: `Phone: ${company.phone}`, style: 'companyAddress' },
							{ text: `Email: ${company.email}`, style: 'companyAddress' },
							company.gstNumber
								? { text: `GSTIN: ${company.gstNumber}`, style: 'companyGst' }
								: null
						].filter(Boolean) as Content[]
					},
					{
						width: 'auto',
						stack: [
							{ text: 'TAX INVOICE', style: 'invoiceTitle' },
							{ text: invoice.invoiceNumber, style: 'invoiceNumber' }
						],
						alignment: 'right'
					}
				]
			},

			{ canvas: [{ type: 'line', x1: 0, y1: 10, x2: 515, y2: 10, lineWidth: 1 }] },

			// Invoice Details
			{
				columns: [
					{
						width: '*',
						stack: [
							{ text: 'Bill To:', style: 'sectionLabel', margin: [0, 15, 0, 5] },
							{ text: invoice.clientName, style: 'clientName' },
							invoice.billingAddress
								? {
										text: [
											invoice.billingAddress.addressLine1,
											invoice.billingAddress.addressLine2 ? '\n' + invoice.billingAddress.addressLine2 : '',
											'\n',
											invoice.billingAddress.city,
											', ',
											invoice.billingAddress.state,
											' - ',
											invoice.billingAddress.pincode
										],
										style: 'clientAddress'
								  }
								: null,
							invoice.clientGst
								? { text: `GSTIN: ${invoice.clientGst}`, style: 'clientGst' }
								: null
						].filter(Boolean) as Content[]
					},
					{
						width: 150,
						stack: [
							{
								table: {
									widths: ['*', '*'],
									body: [
										[
											{ text: 'Invoice Date', style: 'detailLabel' },
											{ text: invoiceDate, style: 'detailValue' }
										],
										[
											{ text: 'Due Date', style: 'detailLabel' },
											{ text: dueDate, style: 'detailValue' }
										],
										[
											{ text: 'Payment Terms', style: 'detailLabel' },
											{ text: 'Net 30', style: 'detailValue' }
										]
									]
								},
								layout: 'noBorders',
								margin: [0, 15, 0, 0]
							}
						]
					}
				]
			},

			// Items Table
			{
				table: {
					headerRows: 1,
					widths: [20, '*', 50, 40, 60, 50, 70],
					body: itemsTableBody
				},
				layout: {
					hLineWidth: () => 0.5,
					vLineWidth: () => 0.5,
					hLineColor: () => '#cccccc',
					vLineColor: () => '#cccccc',
					paddingLeft: () => 5,
					paddingRight: () => 5,
					paddingTop: () => 5,
					paddingBottom: () => 5
				},
				margin: [0, 20, 0, 0]
			},

			// Totals
			{
				columns: [
					{ width: '*', text: '' },
					{
						width: 200,
						table: {
							widths: ['*', 'auto'],
							body: [
								[
									{ text: 'Subtotal', style: 'totalLabel' },
									{ text: formatAmount(invoice.subtotal), style: 'totalValue' }
								],
								invoice.discountAmount > 0
									? [
											{ text: 'Discount', style: 'totalLabel' },
											{ text: `-${formatAmount(invoice.discountAmount)}`, style: 'totalValue' }
									  ]
									: null,
								[
									{ text: 'CGST', style: 'totalLabel' },
									{ text: formatAmount(invoice.cgstAmount), style: 'totalValue' }
								],
								[
									{ text: 'SGST', style: 'totalLabel' },
									{ text: formatAmount(invoice.sgstAmount), style: 'totalValue' }
								],
								invoice.roundOff !== 0
									? [
											{ text: 'Round Off', style: 'totalLabel' },
											{ text: formatAmount(invoice.roundOff), style: 'totalValue' }
									  ]
									: null,
								[
									{ text: 'Total', style: 'grandTotalLabel' },
									{ text: formatAmount(invoice.grandTotal), style: 'grandTotalValue' }
								]
							].filter(Boolean) as Content[][]
						},
						layout: 'noBorders',
						margin: [0, 10, 0, 0]
					}
				]
			},

			// Amount in words
			{
				text: `Amount in Words: ${numberToWords(toRupees(invoice.grandTotal))} Only`,
				style: 'amountInWords',
				margin: [0, 20, 0, 0]
			},

			// Terms and Notes
			invoice.notes
				? {
						stack: [
							{ text: 'Notes:', style: 'sectionLabel', margin: [0, 20, 0, 5] },
							{ text: invoice.notes, style: 'notes' }
						]
				  }
				: null,

			// Signature
			{
				columns: [
					{ width: '*', text: '' },
					{
						width: 150,
						stack: [
							{ text: 'Authorized Signatory', style: 'signatureLabel', margin: [0, 50, 0, 0] },
							{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: 130, y2: 0, lineWidth: 1 }] },
							{ text: company.name, style: 'signatureName', margin: [0, 5, 0, 0] }
						],
						alignment: 'center'
					}
				]
			}
		].filter(Boolean) as Content[],

		styles: {
			companyName: { fontSize: 16, bold: true, color: '#1e40af' },
			companyAddress: { fontSize: 9, color: '#666666', margin: [0, 2, 0, 0] },
			companyGst: { fontSize: 9, bold: true, margin: [0, 5, 0, 0] },
			invoiceTitle: { fontSize: 20, bold: true, color: '#1e40af' },
			invoiceNumber: { fontSize: 12, margin: [0, 5, 0, 0] },
			sectionLabel: { fontSize: 10, bold: true, color: '#666666' },
			clientName: { fontSize: 12, bold: true },
			clientAddress: { fontSize: 10, color: '#333333', margin: [0, 3, 0, 0] },
			clientGst: { fontSize: 9, bold: true, margin: [0, 5, 0, 0] },
			detailLabel: { fontSize: 9, color: '#666666' },
			detailValue: { fontSize: 9, bold: true },
			tableHeader: { fontSize: 9, bold: true, fillColor: '#f3f4f6', color: '#374151' },
			tableCell: { fontSize: 9 },
			totalLabel: { fontSize: 10, alignment: 'right' },
			totalValue: { fontSize: 10, alignment: 'right' },
			grandTotalLabel: { fontSize: 11, bold: true, alignment: 'right' },
			grandTotalValue: { fontSize: 11, bold: true, alignment: 'right' },
			amountInWords: { fontSize: 10, italics: true, color: '#666666' },
			notes: { fontSize: 9, color: '#666666' },
			signatureLabel: { fontSize: 9, color: '#666666' },
			signatureName: { fontSize: 9, bold: true }
		},

		footer: (currentPage, pageCount) => ({
			text: `Page ${currentPage} of ${pageCount}`,
			alignment: 'center',
			fontSize: 8,
			color: '#999999',
			margin: [0, 20, 0, 0]
		})
	};

	return docDefinition;
}

function formatAmount(paise: number): string {
	const rupees = paise / 100;
	return new Intl.NumberFormat('en-IN', {
		style: 'currency',
		currency: 'INR',
		minimumFractionDigits: 2
	}).format(rupees);
}

function numberToWords(num: number): string {
	const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
	const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
	const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

	if (num === 0) return 'Zero Rupees';

	const rupees = Math.floor(num);
	const paise = Math.round((num - rupees) * 100);

	function convertBelowThousand(n: number): string {
		if (n === 0) return '';
		if (n < 10) return ones[n];
		if (n < 20) return teens[n - 10];
		if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
		return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + convertBelowThousand(n % 100) : '');
	}

	function convert(n: number): string {
		if (n === 0) return '';
		if (n < 1000) return convertBelowThousand(n);
		if (n < 100000) {
			return convertBelowThousand(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + convertBelowThousand(n % 1000) : '');
		}
		if (n < 10000000) {
			return convertBelowThousand(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '');
		}
		return convertBelowThousand(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '');
	}

	let result = convert(rupees) + ' Rupees';
	if (paise > 0) {
		result += ' and ' + convertBelowThousand(paise) + ' Paise';
	}

	return result;
}
