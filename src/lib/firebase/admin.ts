// ═══════════════════════════════════════════════════════════════════
// FIREBASE ADMIN SDK CONFIGURATION
// Server-side only - used in SvelteKit server routes
// Uses lazy initialization to avoid build-time errors
// ═══════════════════════════════════════════════════════════════════

import { initializeApp, getApps, cert, type App, applicationDefault } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore, FieldValue, Timestamp } from 'firebase-admin/firestore';

let _adminApp: App | null = null;
let _adminAuth: Auth | null = null;
let _adminDb: Firestore | null = null;
let _initialized = false;

function getOrInitializeApp(): App {
	if (!_initialized) {
		if (!getApps().length) {
			// In production, use service account credentials
			// Option 1: Use FIREBASE_SERVICE_ACCOUNT environment variable (JSON string)
			// Option 2: Use GOOGLE_APPLICATION_CREDENTIALS environment variable (file path)
			const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

			if (serviceAccountJson) {
				// Parse JSON service account from environment variable
				const serviceAccount = JSON.parse(serviceAccountJson);
				_adminApp = initializeApp({
					credential: cert(serviceAccount),
					projectId: serviceAccount.project_id || process.env.FIREBASE_PROJECT_ID
				});
			} else {
				// Try Application Default Credentials (ADC)
				// This works when GOOGLE_APPLICATION_CREDENTIALS is set or in Google Cloud environments
				_adminApp = initializeApp({
					credential: applicationDefault(),
					projectId: process.env.FIREBASE_PROJECT_ID
				});
			}
		} else {
			_adminApp = getApps()[0];
		}
		_initialized = true;
	}
	return _adminApp!;
}

// Lazy getters to avoid initialization during build
export function getAdminApp(): App {
	return getOrInitializeApp();
}

export function getAdminAuth(): Auth {
	if (!_adminAuth) {
		_adminAuth = getAuth(getOrInitializeApp());
	}
	return _adminAuth;
}

export function getAdminDb(): Firestore {
	if (!_adminDb) {
		_adminDb = getFirestore(getOrInitializeApp());
	}
	return _adminDb;
}

// Export getters as properties for backwards compatibility
// These will only initialize when actually accessed at runtime
export const adminApp = {
	get current() {
		return getAdminApp();
	}
};

export const adminAuth = {
	get verifyIdToken() {
		return getAdminAuth().verifyIdToken.bind(getAdminAuth());
	},
	get getUser() {
		return getAdminAuth().getUser.bind(getAdminAuth());
	},
	get createUser() {
		return getAdminAuth().createUser.bind(getAdminAuth());
	},
	get updateUser() {
		return getAdminAuth().updateUser.bind(getAdminAuth());
	},
	get deleteUser() {
		return getAdminAuth().deleteUser.bind(getAdminAuth());
	}
};

export const adminDb = {
	get collection() {
		return getAdminDb().collection.bind(getAdminDb());
	},
	get doc() {
		return getAdminDb().doc.bind(getAdminDb());
	},
	get batch() {
		return getAdminDb().batch.bind(getAdminDb());
	},
	get runTransaction() {
		return getAdminDb().runTransaction.bind(getAdminDb());
	}
};

export { FieldValue, Timestamp };
