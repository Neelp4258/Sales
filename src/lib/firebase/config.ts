// ═══════════════════════════════════════════════════════════════════
// FIREBASE CLIENT CONFIGURATION
// Initialize Firebase Web SDK for client-side operations
// ═══════════════════════════════════════════════════════════════════

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Firebase configuration - Replace with your project's config
// These values should come from environment variables in production
const firebaseConfig = {
	apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'your-api-key',
	authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'your-project.firebaseapp.com',
	projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'your-project-id',
	storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'your-project.appspot.com',
	messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '123456789',
	appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:123456789:web:abc123'
};

// Initialize Firebase (singleton pattern)
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

function initializeFirebase(): { app: FirebaseApp; auth: Auth; db: Firestore } {
	if (!getApps().length) {
		app = initializeApp(firebaseConfig);
	} else {
		app = getApps()[0];
	}

	auth = getAuth(app);
	db = getFirestore(app);

	return { app, auth, db };
}

// Export initialized instances
const firebase = initializeFirebase();

export { firebase, app, auth, db };
export default firebase;
