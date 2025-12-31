// ═══════════════════════════════════════════════════════════════════
// INVOICE PDF API ENDPOINT
// Generates and serves invoice PDF
// ═══════════════════════════════════════════════════════════════════

import { json, type RequestHandler } from '@sveltejs/kit';
import { generateInvoicePdf } from '$lib/server/pdf/invoice';
import { requireAuth, requirePermission } from '$lib/server/auth';

export const GET: RequestHandler = async ({ params, locals }) => {
	try {
		// Check authentication and permission
		requireAuth(locals.user);
		requirePermission(locals.user, 'sales:view');

		const invoiceId = params.id;

		if (!invoiceId) {
			return json({ error: 'Invoice ID is required' }, { status: 400 });
		}

		// Generate PDF
		const pdfBuffer = await generateInvoicePdf(invoiceId);

		// Return PDF
		return new Response(pdfBuffer, {
			headers: {
				'Content-Type': 'application/pdf',
				'Content-Disposition': `inline; filename="invoice-${invoiceId}.pdf"`,
				'Content-Length': pdfBuffer.length.toString()
			}
		});
	} catch (error) {
		console.error('PDF generation error:', error);

		if (error instanceof Error) {
			if (error.message === 'Authentication required') {
				return json({ error: 'Unauthorized' }, { status: 401 });
			}
			if (error.message.startsWith('Permission denied')) {
				return json({ error: 'Forbidden' }, { status: 403 });
			}
			if (error.message === 'Invoice not found') {
				return json({ error: 'Invoice not found' }, { status: 404 });
			}
		}

		return json({ error: 'Failed to generate PDF' }, { status: 500 });
	}
};
