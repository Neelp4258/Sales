// ═══════════════════════════════════════════════════════════════════
// FIREBASE ADMIN SDK CONFIGURATION
// Server-side only - used in SvelteKit server routes
// ═══════════════════════════════════════════════════════════════════

import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore, FieldValue, Timestamp } from 'firebase-admin/firestore';

let adminApp: App;
let adminAuth: Auth;
let adminDb: Firestore;

function initializeAdminFirebase(): { app: App; auth: Auth; db: Firestore } {
	if (!getApps().length) {
		// In production, use service account credentials
		// Option 1: Use GOOGLE_APPLICATION_CREDENTIALS environment variable
		// Option 2: Pass service account directly
		const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
			? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
			: undefined;

		adminApp = initializeApp({
			credential: serviceAccount ? cert(serviceAccount) : undefined,
			projectId: process.env.FIREBASE_PROJECT_ID || 'your-project-id'
		});
	} else {
		adminApp = getApps()[0];
	}

	adminAuth = getAuth(adminApp);
	adminDb = getFirestore(adminApp);

	return { app: adminApp, auth: adminAuth, db: adminDb };
}

// Initialize on first import
const admin = initializeAdminFirebase();

export { admin, adminApp, adminAuth, adminDb, FieldValue, Timestamp };
export default admin;
