// ═══════════════════════════════════════════════════════════════════
// TOAST STORE
// Global toast notification system
// ═══════════════════════════════════════════════════════════════════

import { writable, derived } from 'svelte/store';

// ─────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
	id: string;
	type: ToastType;
	message: string;
	title?: string;
	duration?: number;
	dismissible?: boolean;
}

interface ToastState {
	toasts: Toast[];
}

// ─────────────────────────────────────────────────────────────────────
// Store Creation
// ─────────────────────────────────────────────────────────────────────

function createToastStore() {
	const { subscribe, update } = writable<ToastState>({ toasts: [] });

	function generateId(): string {
		return `toast_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
	}

	function add(toast: Omit<Toast, 'id'>): string {
		const id = generateId();
		const duration = toast.duration ?? 5000;
		const dismissible = toast.dismissible ?? true;

		update((state) => ({
			toasts: [...state.toasts, { ...toast, id, duration, dismissible }]
		}));

		// Auto-dismiss after duration
		if (duration > 0) {
			setTimeout(() => {
				dismiss(id);
			}, duration);
		}

		return id;
	}

	function dismiss(id: string): void {
		update((state) => ({
			toasts: state.toasts.filter((t) => t.id !== id)
		}));
	}

	function dismissAll(): void {
		update(() => ({ toasts: [] }));
	}

	// Convenience methods
	function success(message: string, title?: string): string {
		return add({ type: 'success', message, title });
	}

	function error(message: string, title?: string): string {
		return add({ type: 'error', message, title, duration: 8000 });
	}

	function warning(message: string, title?: string): string {
		return add({ type: 'warning', message, title });
	}

	function info(message: string, title?: string): string {
		return add({ type: 'info', message, title });
	}

	return {
		subscribe,
		add,
		dismiss,
		dismissAll,
		success,
		error,
		warning,
		info
	};
}

// ─────────────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────────────

export const toastStore = createToastStore();

// Derived store for just the toasts array
export const toasts = derived(toastStore, ($state) => $state.toasts);
