// ═══════════════════════════════════════════════════════════════════
// AUTH STORE
// Reactive authentication state management
// ═══════════════════════════════════════════════════════════════════

import { writable, derived, get } from 'svelte/store';
import {
	signInWithEmailAndPassword,
	signOut as firebaseSignOut,
	onAuthStateChanged,
	type User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '$lib/firebase/config';
import { COLLECTIONS } from '$lib/firebase/collections';
import type { AuthUser, Permission, User } from '$lib/types';
import { browser } from '$app/environment';

// ─────────────────────────────────────────────────────────────────────
// Dev Admin (Hardcoded for development/testing)
// ─────────────────────────────────────────────────────────────────────

const DEV_ADMIN_EMAIL = 'admin@admin.com';
const DEV_ADMIN_PASSWORD = 'admin123';
const DEV_SESSION_KEY = 'erp_dev_session';

const DEV_ADMIN_USER: AuthUser = {
	id: 'dev-admin-001',
	uid: 'dev-admin-001',
	email: DEV_ADMIN_EMAIL,
	displayName: 'Super Admin',
	photoURL: undefined,
	roleId: 'admin',
	roleName: 'Admin',
	permissions: [
		'dashboard:view',
		'vendors:view', 'vendors:create', 'vendors:edit', 'vendors:delete', 'vendors:ledger',
		'clients:view', 'clients:create', 'clients:edit', 'clients:delete', 'clients:ledger', 'clients:credit_limit',
		'inventory:view', 'inventory:create', 'inventory:edit', 'inventory:delete', 'inventory:adjustment', 'inventory:transfer',
		'purchase:view', 'purchase:create_po', 'purchase:approve_po', 'purchase:create_invoice', 'purchase:edit', 'purchase:cancel',
		'sales:view', 'sales:create_order', 'sales:approve_order', 'sales:create_invoice', 'sales:edit', 'sales:cancel', 'sales:discount',
		'payments:view', 'payments:receive', 'payments:make', 'payments:void',
		'credits:view', 'credits:create', 'credits:approve',
		'leads:view', 'leads:create', 'leads:edit', 'leads:convert', 'leads:assign',
		'reports:view', 'reports:export', 'reports:financial',
		'settings:view', 'settings:edit', 'settings:users', 'settings:roles', 'settings:audit'
	],
	isActive: true
};

// ─────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────

interface AuthState {
	user: AuthUser | null;
	isLoading: boolean;
	isInitialized: boolean;
	error: string | null;
	isDevSession: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// Store Creation
// ─────────────────────────────────────────────────────────────────────

function createAuthStore() {
	const { subscribe, set, update } = writable<AuthState>({
		user: null,
		isLoading: true,
		isInitialized: false,
		error: null,
		isDevSession: false
	});

	let unsubscribeAuth: (() => void) | null = null;

	// Check for existing dev session
	function checkDevSession(): boolean {
		if (!browser) return false;
		try {
			const session = localStorage.getItem(DEV_SESSION_KEY);
			return session === 'true';
		} catch {
			return false;
		}
	}

	// Initialize auth listener
	function init() {
		// Check for dev session first
		if (checkDevSession()) {
			update((state) => ({
				...state,
				user: DEV_ADMIN_USER,
				isLoading: false,
				isInitialized: true,
				error: null,
				isDevSession: true
			}));
			return;
		}

		if (unsubscribeAuth) return;

		unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
			if (firebaseUser) {
				try {
					const authUser = await fetchUserData(firebaseUser);
					update((state) => ({
						...state,
						user: authUser,
						isLoading: false,
						isInitialized: true,
						error: null,
						isDevSession: false
					}));
				} catch (err) {
					console.error('Error fetching user data:', err);
					update((state) => ({
						...state,
						user: null,
						isLoading: false,
						isInitialized: true,
						error: 'Failed to load user data',
						isDevSession: false
					}));
				}
			} else {
				update((state) => ({
					...state,
					user: null,
					isLoading: false,
					isInitialized: true,
					error: null,
					isDevSession: false
				}));
			}
		});
	}

	// Fetch user data from Firestore
	async function fetchUserData(firebaseUser: FirebaseUser): Promise<AuthUser> {
		const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));

		if (!userDoc.exists()) {
			throw new Error('User document not found');
		}

		const userData = userDoc.data() as User;

		// Fetch role permissions if not already included
		let permissions: Permission[] = [];
		if (userData.roleId) {
			const roleDoc = await getDoc(doc(db, COLLECTIONS.ROLES, userData.roleId));
			if (roleDoc.exists()) {
				permissions = roleDoc.data().permissions || [];
			}
		}

		// Merge with custom permissions
		if (userData.customPermissions) {
			permissions = [...new Set([...permissions, ...userData.customPermissions])];
		}

		return {
			id: userDoc.id,
			uid: firebaseUser.uid,
			email: userData.email,
			displayName: userData.displayName,
			photoURL: userData.photoURL,
			roleId: userData.roleId,
			roleName: userData.roleName,
			permissions,
			isActive: userData.isActive
		};
	}

	// Sign in
	async function signIn(email: string, password: string): Promise<void> {
		update((state) => ({ ...state, isLoading: true, error: null }));

		// Check for dev admin credentials first
		if (email === DEV_ADMIN_EMAIL && password === DEV_ADMIN_PASSWORD) {
			if (browser) {
				localStorage.setItem(DEV_SESSION_KEY, 'true');
			}
			update((state) => ({
				...state,
				user: DEV_ADMIN_USER,
				isLoading: false,
				isInitialized: true,
				error: null,
				isDevSession: true
			}));
			return;
		}

		try {
			await signInWithEmailAndPassword(auth, email, password);
		} catch (err: unknown) {
			const error = err as { code?: string; message?: string };
			let errorMessage = 'Failed to sign in';

			if (error.code === 'auth/invalid-credential') {
				errorMessage = 'Invalid email or password';
			} else if (error.code === 'auth/user-disabled') {
				errorMessage = 'This account has been disabled';
			} else if (error.code === 'auth/too-many-requests') {
				errorMessage = 'Too many attempts. Please try again later';
			}

			update((state) => ({
				...state,
				isLoading: false,
				error: errorMessage
			}));
			throw new Error(errorMessage);
		}
	}

	// Sign out
	async function signOut(): Promise<void> {
		update((state) => ({ ...state, isLoading: true }));

		// Clear dev session if exists
		if (browser) {
			localStorage.removeItem(DEV_SESSION_KEY);
		}

		const state = get({ subscribe });
		if (state.isDevSession) {
			update((s) => ({
				...s,
				user: null,
				isLoading: false,
				isDevSession: false,
				error: null
			}));
			return;
		}

		try {
			await firebaseSignOut(auth);
		} catch {
			update((state) => ({
				...state,
				isLoading: false,
				error: 'Failed to sign out'
			}));
		}
	}

	// Clear error
	function clearError() {
		update((state) => ({ ...state, error: null }));
	}

	// Cleanup
	function destroy() {
		if (unsubscribeAuth) {
			unsubscribeAuth();
			unsubscribeAuth = null;
		}
	}

	return {
		subscribe,
		init,
		signIn,
		signOut,
		clearError,
		destroy
	};
}

// ─────────────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────────────

export const authStore = createAuthStore();

// Derived stores for convenience
export const user = derived(authStore, ($auth) => $auth.user);
export const isAuthenticated = derived(authStore, ($auth) => !!$auth.user);
export const isLoading = derived(authStore, ($auth) => $auth.isLoading);
export const isInitialized = derived(authStore, ($auth) => $auth.isInitialized);
export const authError = derived(authStore, ($auth) => $auth.error);

// Permission check helpers
export function hasPermission(permission: Permission): boolean {
	const state = get(authStore);
	return state.user?.permissions.includes(permission) ?? false;
}

export function hasAnyPermission(permissions: Permission[]): boolean {
	const state = get(authStore);
	if (!state.user) return false;
	return permissions.some((p) => state.user!.permissions.includes(p));
}

export function hasAllPermissions(permissions: Permission[]): boolean {
	const state = get(authStore);
	if (!state.user) return false;
	return permissions.every((p) => state.user!.permissions.includes(p));
}
