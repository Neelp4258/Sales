// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		interface Error {
			message: string;
			code?: string;
		}
		interface Locals {
			user: import('$lib/types/auth').AuthUser | null;
			firebaseUser: import('firebase-admin/auth').DecodedIdToken | null;
		}
		interface PageData {
			user?: import('$lib/types/auth').AuthUser | null;
		}
		interface PageState {}
		interface Platform {}
	}
}

export {};
