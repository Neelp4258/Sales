// ═══════════════════════════════════════════════════════════════════
// AUTHENTICATION & AUTHORIZATION TYPES
// User, Role, and Permission definitions
// ═══════════════════════════════════════════════════════════════════

import type { BaseDocument, SoftDeleteFields, Contact, Timestamp } from './common';

// ─────────────────────────────────────────────────────────────────────
// Permission System
// ─────────────────────────────────────────────────────────────────────

export type Permission =
	// Dashboard
	| 'dashboard:view'

	// Vendor Management
	| 'vendors:view'
	| 'vendors:create'
	| 'vendors:edit'
	| 'vendors:delete'
	| 'vendors:ledger'

	// Client Management
	| 'clients:view'
	| 'clients:create'
	| 'clients:edit'
	| 'clients:delete'
	| 'clients:ledger'
	| 'clients:credit_limit'

	// Inventory
	| 'inventory:view'
	| 'inventory:create'
	| 'inventory:edit'
	| 'inventory:delete'
	| 'inventory:adjustment'
	| 'inventory:transfer'

	// Purchase
	| 'purchase:view'
	| 'purchase:create_po'
	| 'purchase:approve_po'
	| 'purchase:create_invoice'
	| 'purchase:edit'
	| 'purchase:cancel'

	// Sales
	| 'sales:view'
	| 'sales:create_order'
	| 'sales:approve_order'
	| 'sales:create_invoice'
	| 'sales:edit'
	| 'sales:cancel'
	| 'sales:discount'

	// Payments
	| 'payments:view'
	| 'payments:receive'
	| 'payments:make'
	| 'payments:void'

	// Credits & Notes
	| 'credits:view'
	| 'credits:create'
	| 'credits:approve'

	// Leads
	| 'leads:view'
	| 'leads:create'
	| 'leads:edit'
	| 'leads:convert'
	| 'leads:assign'

	// Reports
	| 'reports:view'
	| 'reports:export'
	| 'reports:financial'

	// Settings
	| 'settings:view'
	| 'settings:edit'
	| 'settings:users'
	| 'settings:roles'
	| 'settings:audit';

// ─────────────────────────────────────────────────────────────────────
// Role Definition
// ─────────────────────────────────────────────────────────────────────

export interface Role extends BaseDocument {
	name: string;
	description: string;
	permissions: Permission[];
	isSystemRole: boolean; // Cannot be deleted or modified
	priority: number; // Higher priority = more authority
}

// Predefined role templates
export const ROLE_TEMPLATES = {
	ADMIN: 'admin',
	MANAGER: 'manager',
	ACCOUNTANT: 'accountant',
	SALES_EXECUTIVE: 'sales_executive',
	PURCHASE_EXECUTIVE: 'purchase_executive',
	INVENTORY_MANAGER: 'inventory_manager',
	VIEWER: 'viewer'
} as const;

export type RoleTemplate = (typeof ROLE_TEMPLATES)[keyof typeof ROLE_TEMPLATES];

// ─────────────────────────────────────────────────────────────────────
// User Definition
// ─────────────────────────────────────────────────────────────────────

export interface User extends BaseDocument, SoftDeleteFields {
	// Firebase Auth UID
	uid: string;

	// Profile
	email: string;
	displayName: string;
	phone?: string;
	photoURL?: string;

	// Role & Permissions
	roleId: string;
	roleName: string; // Denormalized for quick display
	customPermissions?: Permission[]; // Additional permissions beyond role

	// Status
	isActive: boolean;
	isEmailVerified: boolean;
	lastLoginAt?: Timestamp;
	lastActiveAt?: Timestamp;

	// Preferences
	preferences: UserPreferences;

	// Organization
	departmentId?: string;
	managerId?: string;
}

export interface UserPreferences {
	theme: 'light' | 'dark' | 'system';
	language: string;
	timezone: string;
	dateFormat: string;
	currencyDisplay: 'symbol' | 'code';
	itemsPerPage: number;
	notifications: {
		email: boolean;
		push: boolean;
		sms: boolean;
	};
}

// ─────────────────────────────────────────────────────────────────────
// Auth User (Subset for session/context)
// ─────────────────────────────────────────────────────────────────────

export interface AuthUser {
	id: string;
	uid: string;
	email: string;
	displayName: string;
	photoURL?: string;
	roleId: string;
	roleName: string;
	permissions: Permission[];
	isActive: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// Session Types
// ─────────────────────────────────────────────────────────────────────

export interface UserSession {
	user: AuthUser;
	token: string;
	expiresAt: number;
}

// ─────────────────────────────────────────────────────────────────────
// Audit Log
// ─────────────────────────────────────────────────────────────────────

export type AuditAction =
	| 'create'
	| 'update'
	| 'delete'
	| 'view'
	| 'export'
	| 'login'
	| 'logout'
	| 'approve'
	| 'reject'
	| 'cancel'
	| 'void'
	| 'restore';

export interface AuditLog {
	id: string;
	timestamp: Timestamp;
	userId: string;
	userName: string;
	action: AuditAction;
	resourceType: string;
	resourceId: string;
	resourceName?: string;
	changes?: {
		field: string;
		oldValue: unknown;
		newValue: unknown;
	}[];
	ipAddress?: string;
	userAgent?: string;
	metadata?: Record<string, unknown>;
}

// ─────────────────────────────────────────────────────────────────────
// Helper Functions
// ─────────────────────────────────────────────────────────────────────

export function hasPermission(user: AuthUser, permission: Permission): boolean {
	return user.permissions.includes(permission);
}

export function hasAnyPermission(user: AuthUser, permissions: Permission[]): boolean {
	return permissions.some((p) => user.permissions.includes(p));
}

export function hasAllPermissions(user: AuthUser, permissions: Permission[]): boolean {
	return permissions.every((p) => user.permissions.includes(p));
}

// Default permissions for each role template
export const ROLE_PERMISSIONS: Record<RoleTemplate, Permission[]> = {
	admin: [
		// All permissions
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
	manager: [
		'dashboard:view',
		'vendors:view', 'vendors:create', 'vendors:edit', 'vendors:ledger',
		'clients:view', 'clients:create', 'clients:edit', 'clients:ledger', 'clients:credit_limit',
		'inventory:view', 'inventory:create', 'inventory:edit', 'inventory:adjustment',
		'purchase:view', 'purchase:create_po', 'purchase:approve_po', 'purchase:create_invoice', 'purchase:edit',
		'sales:view', 'sales:create_order', 'sales:approve_order', 'sales:create_invoice', 'sales:edit', 'sales:discount',
		'payments:view', 'payments:receive', 'payments:make',
		'credits:view', 'credits:create', 'credits:approve',
		'leads:view', 'leads:create', 'leads:edit', 'leads:convert', 'leads:assign',
		'reports:view', 'reports:export', 'reports:financial',
		'settings:view'
	],
	accountant: [
		'dashboard:view',
		'vendors:view', 'vendors:ledger',
		'clients:view', 'clients:ledger',
		'inventory:view',
		'purchase:view', 'purchase:create_invoice',
		'sales:view', 'sales:create_invoice',
		'payments:view', 'payments:receive', 'payments:make',
		'credits:view', 'credits:create',
		'reports:view', 'reports:export', 'reports:financial'
	],
	sales_executive: [
		'dashboard:view',
		'clients:view', 'clients:create', 'clients:edit',
		'inventory:view',
		'sales:view', 'sales:create_order', 'sales:create_invoice',
		'leads:view', 'leads:create', 'leads:edit', 'leads:convert',
		'reports:view'
	],
	purchase_executive: [
		'dashboard:view',
		'vendors:view', 'vendors:create', 'vendors:edit',
		'inventory:view',
		'purchase:view', 'purchase:create_po', 'purchase:create_invoice',
		'reports:view'
	],
	inventory_manager: [
		'dashboard:view',
		'inventory:view', 'inventory:create', 'inventory:edit', 'inventory:adjustment', 'inventory:transfer',
		'purchase:view',
		'sales:view',
		'reports:view'
	],
	viewer: [
		'dashboard:view',
		'vendors:view',
		'clients:view',
		'inventory:view',
		'purchase:view',
		'sales:view',
		'reports:view'
	]
};
