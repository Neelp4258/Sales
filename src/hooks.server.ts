// ═══════════════════════════════════════════════════════════════════
// SERVER HOOKS
// Authentication middleware and request handling
// ═══════════════════════════════════════════════════════════════════

import type { Handle } from '@sveltejs/kit';
import { verifyToken, extractToken } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
	// Get token from cookies or Authorization header
	const sessionCookie = event.cookies.get('session');
	const authHeader = event.request.headers.get('Authorization');
	const token = sessionCookie || extractToken(authHeader);

	if (token) {
		const result = await verifyToken(token);
		if (result.user) {
			event.locals.user = result.user;
		}
	}

	// Protected routes check
	const protectedPaths = [
		'/dashboard',
		'/sales',
		'/inventory',
		'/parties',
		'/reports',
		'/settings',
		'/api'
	];

	const isProtected = protectedPaths.some((path) => event.url.pathname.startsWith(path));
	const isApiRoute = event.url.pathname.startsWith('/api');

	if (isProtected && !event.locals.user) {
		if (isApiRoute) {
			return new Response(JSON.stringify({ error: 'Unauthorized' }), {
				status: 401,
				headers: { 'Content-Type': 'application/json' }
			});
		}
		// Redirect to login for non-API routes
		return new Response(null, {
			status: 302,
			headers: { Location: `/login?redirect=${encodeURIComponent(event.url.pathname)}` }
		});
	}

	const response = await resolve(event);
	return response;
};
