// ═══════════════════════════════════════════════════════════════════
// SERVER-SIDE AUTHENTICATION
// Token verification and user context for server routes
// ═══════════════════════════════════════════════════════════════════

import { adminAuth, adminDb } from '$lib/firebase/admin';
import { COLLECTIONS } from '$lib/firebase/collections';
import type { AuthUser, Permission, User, Role } from '$lib/types';

export interface VerifyTokenResult {
	user: AuthUser | null;
	error: string | null;
}

/**
 * Verify Firebase ID token and return user data
 */
export async function verifyToken(token: string): Promise<VerifyTokenResult> {
	try {
		// Verify the token
		const decodedToken = await adminAuth.verifyIdToken(token);

		// Get user document from Firestore
		const userDoc = await adminDb.collection(COLLECTIONS.USERS).doc(decodedToken.uid).get();

		if (!userDoc.exists) {
			return { user: null, error: 'User not found' };
		}

		const userData = userDoc.data() as User;

		// Check if user is active
		if (!userData.isActive) {
			return { user: null, error: 'User account is disabled' };
		}

		// Get role permissions
		let permissions: Permission[] = [];
		if (userData.roleId) {
			const roleDoc = await adminDb.collection(COLLECTIONS.ROLES).doc(userData.roleId).get();
			if (roleDoc.exists) {
				const roleData = roleDoc.data() as Role;
				permissions = roleData.permissions || [];
			}
		}

		// Merge with custom permissions
		if (userData.customPermissions) {
			permissions = [...new Set([...permissions, ...userData.customPermissions])];
		}

		const authUser: AuthUser = {
			id: userDoc.id,
			uid: decodedToken.uid,
			email: userData.email,
			displayName: userData.displayName,
			photoURL: userData.photoURL,
			roleId: userData.roleId,
			roleName: userData.roleName,
			permissions,
			isActive: userData.isActive
		};

		return { user: authUser, error: null };
	} catch (err) {
		console.error('Token verification error:', err);
		return { user: null, error: 'Invalid or expired token' };
	}
}

/**
 * Extract token from authorization header
 */
export function extractToken(authHeader: string | null): string | null {
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return null;
	}
	return authHeader.substring(7);
}

/**
 * Check if user has required permission
 */
export function hasPermission(user: AuthUser, permission: Permission): boolean {
	return user.permissions.includes(permission);
}

/**
 * Check if user has any of the required permissions
 */
export function hasAnyPermission(user: AuthUser, permissions: Permission[]): boolean {
	return permissions.some((p) => user.permissions.includes(p));
}

/**
 * Check if user has all of the required permissions
 */
export function hasAllPermissions(user: AuthUser, permissions: Permission[]): boolean {
	return permissions.every((p) => user.permissions.includes(p));
}

/**
 * Require authentication - throw error if not authenticated
 */
export function requireAuth(user: AuthUser | null): asserts user is AuthUser {
	if (!user) {
		throw new Error('Authentication required');
	}
}

/**
 * Require specific permission - throw error if not authorized
 */
export function requirePermission(user: AuthUser | null, permission: Permission): void {
	requireAuth(user);
	if (!hasPermission(user, permission)) {
		throw new Error(`Permission denied: ${permission}`);
	}
}
