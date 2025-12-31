#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════
// SEED SUPER ADMIN SCRIPT
// Run this script to create an admin role and super admin user
// Usage: node scripts/seed-admin.js
// ═══════════════════════════════════════════════════════════════════

import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

// ─────────────────────────────────────────────────────────────────────
// CONFIGURATION - Update these values!
// ─────────────────────────────────────────────────────────────────────

const ADMIN_EMAIL = 'admin@example.com';  // Change this!
const ADMIN_PASSWORD = 'Admin@123456';     // Change this!
const ADMIN_NAME = 'Super Admin';

// All available permissions
const ALL_PERMISSIONS = [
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
];

// ─────────────────────────────────────────────────────────────────────
// Initialize Firebase Admin
// ─────────────────────────────────────────────────────────────────────

async function initFirebase() {
	// Option 1: Use GOOGLE_APPLICATION_CREDENTIALS env var (recommended)
	// Option 2: Use FIREBASE_SERVICE_ACCOUNT env var (JSON string)

	const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

	if (serviceAccountJson) {
		const serviceAccount = JSON.parse(serviceAccountJson);
		initializeApp({
			credential: cert(serviceAccount),
			projectId: serviceAccount.project_id
		});
	} else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
		// Will automatically use the service account file
		initializeApp({
			projectId: process.env.FIREBASE_PROJECT_ID
		});
	} else {
		console.error('❌ No Firebase credentials found!');
		console.log('\nSet one of these environment variables:');
		console.log('  - GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json');
		console.log('  - FIREBASE_SERVICE_ACCOUNT=\'{"type":"service_account",...}\'');
		process.exit(1);
	}
}

// ─────────────────────────────────────────────────────────────────────
// Seed Functions
// ─────────────────────────────────────────────────────────────────────

async function seedAdminRole(db) {
	const roleId = 'admin';
	const roleRef = db.collection('roles').doc(roleId);

	const existing = await roleRef.get();
	if (existing.exists) {
		console.log('✓ Admin role already exists');
		return roleId;
	}

	await roleRef.set({
		name: 'Admin',
		description: 'Super Administrator with full access',
		permissions: ALL_PERMISSIONS,
		isSystemRole: true,
		priority: 100,
		createdAt: FieldValue.serverTimestamp(),
		updatedAt: FieldValue.serverTimestamp()
	});

	console.log('✓ Created admin role');
	return roleId;
}

async function seedSuperAdmin(auth, db, roleId) {
	let userRecord;

	// Check if user exists in Firebase Auth
	try {
		userRecord = await auth.getUserByEmail(ADMIN_EMAIL);
		console.log('✓ Admin user already exists in Firebase Auth');
	} catch (error) {
		if (error.code === 'auth/user-not-found') {
			// Create user in Firebase Auth
			userRecord = await auth.createUser({
				email: ADMIN_EMAIL,
				password: ADMIN_PASSWORD,
				displayName: ADMIN_NAME,
				emailVerified: true
			});
			console.log('✓ Created admin user in Firebase Auth');
		} else {
			throw error;
		}
	}

	// Check/create user document in Firestore
	const userRef = db.collection('users').doc(userRecord.uid);
	const userDoc = await userRef.get();

	if (userDoc.exists) {
		console.log('✓ Admin user document already exists in Firestore');
		return;
	}

	await userRef.set({
		uid: userRecord.uid,
		email: ADMIN_EMAIL,
		displayName: ADMIN_NAME,
		roleId: roleId,
		roleName: 'Admin',
		isActive: true,
		isEmailVerified: true,
		preferences: {
			theme: 'system',
			language: 'en',
			timezone: 'Asia/Kolkata',
			dateFormat: 'DD/MM/YYYY',
			currencyDisplay: 'symbol',
			itemsPerPage: 25,
			notifications: {
				email: true,
				push: true,
				sms: false
			}
		},
		createdAt: FieldValue.serverTimestamp(),
		updatedAt: FieldValue.serverTimestamp()
	});

	console.log('✓ Created admin user document in Firestore');
}

// ─────────────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────────────

async function main() {
	console.log('🚀 Seeding Super Admin...\n');

	await initFirebase();

	const auth = getAuth();
	const db = getFirestore();

	// Create admin role
	const roleId = await seedAdminRole(db);

	// Create super admin user
	await seedSuperAdmin(auth, db, roleId);

	console.log('\n✅ Done!');
	console.log('\n📧 Login credentials:');
	console.log(`   Email: ${ADMIN_EMAIL}`);
	console.log(`   Password: ${ADMIN_PASSWORD}`);
	console.log('\n⚠️  IMPORTANT: Change the password after first login!');
}

main().catch((error) => {
	console.error('❌ Error:', error.message);
	process.exit(1);
});
