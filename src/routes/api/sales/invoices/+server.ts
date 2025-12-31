// ═══════════════════════════════════════════════════════════════════
// SALES INVOICES API
// Create and list sales invoices
// ═══════════════════════════════════════════════════════════════════

import { json, type RequestHandler } from '@sveltejs/kit';
import { adminDb, Timestamp } from '$lib/firebase/admin';
import { COLLECTIONS } from '$lib/firebase/collections';
import { createSalesInvoice } from '$lib/server/transactions/sales';
import { requireAuth, requirePermission } from '$lib/server/auth';
import type { SalesInvoice } from '$lib/types';

// GET - List sales invoices
export const GET: RequestHandler = async ({ url, locals }) => {
	try {
		requireAuth(locals.user);
		requirePermission(locals.user, 'sales:view');

		const limit = parseInt(url.searchParams.get('limit') || '20');
		const status = url.searchParams.get('status');
		const paymentStatus = url.searchParams.get('paymentStatus');
		const clientId = url.searchParams.get('clientId');
		const startDate = url.searchParams.get('startDate');
		const endDate = url.searchParams.get('endDate');

		let query = adminDb
			.collection(COLLECTIONS.SALES_INVOICES)
			.where('isDeleted', '==', false)
			.orderBy('invoiceDate', 'desc')
			.limit(limit);

		if (status) {
			query = query.where('status', '==', status);
		}

		if (paymentStatus) {
			query = query.where('paymentStatus', '==', paymentStatus);
		}

		if (clientId) {
			query = query.where('clientId', '==', clientId);
		}

		const snapshot = await query.get();
		const invoices = snapshot.docs.map((doc) => ({
			id: doc.id,
			...doc.data()
		}));

		return json({
			success: true,
			data: invoices
		});
	} catch (error) {
		console.error('List invoices error:', error);

		if (error instanceof Error) {
			if (error.message === 'Authentication required') {
				return json({ success: false, error: 'Unauthorized' }, { status: 401 });
			}
			if (error.message.startsWith('Permission denied')) {
				return json({ success: false, error: 'Forbidden' }, { status: 403 });
			}
		}

		return json({ success: false, error: 'Failed to list invoices' }, { status: 500 });
	}
};

// POST - Create new sales invoice
export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		requireAuth(locals.user);
		requirePermission(locals.user, 'sales:create_invoice');

		const body = await request.json();

		// Validate required fields
		if (!body.clientId) {
			return json({ success: false, error: 'Client ID is required' }, { status: 400 });
		}

		if (!body.items || body.items.length === 0) {
			return json({ success: false, error: 'At least one item is required' }, { status: 400 });
		}

		// Convert amounts from rupees to paise
		const items = body.items.map((item: {
			productId: string;
			quantity: number;
			unitPrice: number;
			discountPercent?: number;
			freeQuantity?: number;
			notes?: string;
		}) => ({
			productId: item.productId,
			quantity: item.quantity,
			unitPrice: Math.round(item.unitPrice * 100), // Convert to paise
			discountPercent: item.discountPercent || 0,
			freeQuantity: item.freeQuantity || 0,
			notes: item.notes
		}));

		const result = await createSalesInvoice({
			clientId: body.clientId,
			invoiceDate: new Date(body.invoiceDate || Date.now()),
			dueDate: new Date(body.dueDate || Date.now() + 30 * 24 * 60 * 60 * 1000), // Default 30 days
			salesOrderId: body.salesOrderId,
			salesPersonId: body.salesPersonId || locals.user!.id,
			items,
			discountPercent: body.discountPercent || 0,
			shippingCharges: body.shippingCharges ? Math.round(body.shippingCharges * 100) : 0,
			otherCharges: body.otherCharges ? Math.round(body.otherCharges * 100) : 0,
			notes: body.notes,
			createdBy: locals.user!.id,
			createdByName: locals.user!.displayName
		});

		if (!result.success) {
			return json({ success: false, error: result.error }, { status: 400 });
		}

		return json({
			success: true,
			data: {
				invoiceId: result.invoiceId,
				invoiceNumber: result.invoiceNumber
			}
		});
	} catch (error) {
		console.error('Create invoice error:', error);

		if (error instanceof Error) {
			if (error.message === 'Authentication required') {
				return json({ success: false, error: 'Unauthorized' }, { status: 401 });
			}
			if (error.message.startsWith('Permission denied')) {
				return json({ success: false, error: 'Forbidden' }, { status: 403 });
			}
		}

		return json({ success: false, error: 'Failed to create invoice' }, { status: 500 });
	}
};
