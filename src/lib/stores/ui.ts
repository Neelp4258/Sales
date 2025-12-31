// ═══════════════════════════════════════════════════════════════════
// UI STORE
// Global UI state management (modals, drawers, loading states)
// ═══════════════════════════════════════════════════════════════════

import { writable, derived } from 'svelte/store';

// ─────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────

interface ModalConfig {
	id: string;
	component?: unknown;
	props?: Record<string, unknown>;
	title?: string;
	size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
	closable?: boolean;
	onClose?: () => void;
}

interface DrawerConfig {
	id: string;
	component?: unknown;
	props?: Record<string, unknown>;
	title?: string;
	position?: 'left' | 'right' | 'bottom';
	size?: 'sm' | 'md' | 'lg';
	closable?: boolean;
	onClose?: () => void;
}

interface UIState {
	// Global loading
	isLoading: boolean;
	loadingMessage?: string;

	// Modals
	activeModals: ModalConfig[];

	// Drawers
	activeDrawers: DrawerConfig[];

	// Navigation
	isSidebarOpen: boolean;
	isBottomNavVisible: boolean;

	// Search
	isSearchOpen: boolean;
	searchQuery: string;

	// Confirmation dialog
	confirmDialog: {
		isOpen: boolean;
		title: string;
		message: string;
		confirmText: string;
		cancelText: string;
		variant: 'danger' | 'warning' | 'info';
		onConfirm?: () => void;
		onCancel?: () => void;
	} | null;
}

// ─────────────────────────────────────────────────────────────────────
// Store Creation
// ─────────────────────────────────────────────────────────────────────

function createUIStore() {
	const initialState: UIState = {
		isLoading: false,
		loadingMessage: undefined,
		activeModals: [],
		activeDrawers: [],
		isSidebarOpen: false,
		isBottomNavVisible: true,
		isSearchOpen: false,
		searchQuery: '',
		confirmDialog: null
	};

	const { subscribe, update, set } = writable<UIState>(initialState);

	// Loading
	function setLoading(isLoading: boolean, message?: string): void {
		update((state) => ({
			...state,
			isLoading,
			loadingMessage: message
		}));
	}

	// Modals
	function openModal(config: ModalConfig): void {
		update((state) => ({
			...state,
			activeModals: [...state.activeModals, { closable: true, size: 'md', ...config }]
		}));
	}

	function closeModal(id?: string): void {
		update((state) => {
			if (id) {
				const modal = state.activeModals.find((m) => m.id === id);
				modal?.onClose?.();
				return {
					...state,
					activeModals: state.activeModals.filter((m) => m.id !== id)
				};
			}
			// Close top modal
			const topModal = state.activeModals[state.activeModals.length - 1];
			topModal?.onClose?.();
			return {
				...state,
				activeModals: state.activeModals.slice(0, -1)
			};
		});
	}

	function closeAllModals(): void {
		update((state) => {
			state.activeModals.forEach((m) => m.onClose?.());
			return { ...state, activeModals: [] };
		});
	}

	// Drawers
	function openDrawer(config: DrawerConfig): void {
		update((state) => ({
			...state,
			activeDrawers: [
				...state.activeDrawers,
				{ closable: true, position: 'right', size: 'md', ...config }
			]
		}));
	}

	function closeDrawer(id?: string): void {
		update((state) => {
			if (id) {
				const drawer = state.activeDrawers.find((d) => d.id === id);
				drawer?.onClose?.();
				return {
					...state,
					activeDrawers: state.activeDrawers.filter((d) => d.id !== id)
				};
			}
			const topDrawer = state.activeDrawers[state.activeDrawers.length - 1];
			topDrawer?.onClose?.();
			return {
				...state,
				activeDrawers: state.activeDrawers.slice(0, -1)
			};
		});
	}

	// Sidebar
	function toggleSidebar(): void {
		update((state) => ({ ...state, isSidebarOpen: !state.isSidebarOpen }));
	}

	function setSidebarOpen(isOpen: boolean): void {
		update((state) => ({ ...state, isSidebarOpen: isOpen }));
	}

	// Bottom Nav
	function setBottomNavVisible(isVisible: boolean): void {
		update((state) => ({ ...state, isBottomNavVisible: isVisible }));
	}

	// Search
	function toggleSearch(): void {
		update((state) => ({ ...state, isSearchOpen: !state.isSearchOpen, searchQuery: '' }));
	}

	function setSearchQuery(query: string): void {
		update((state) => ({ ...state, searchQuery: query }));
	}

	function closeSearch(): void {
		update((state) => ({ ...state, isSearchOpen: false, searchQuery: '' }));
	}

	// Confirm Dialog
	function confirm(options: {
		title: string;
		message: string;
		confirmText?: string;
		cancelText?: string;
		variant?: 'danger' | 'warning' | 'info';
	}): Promise<boolean> {
		return new Promise((resolve) => {
			update((state) => ({
				...state,
				confirmDialog: {
					isOpen: true,
					title: options.title,
					message: options.message,
					confirmText: options.confirmText || 'Confirm',
					cancelText: options.cancelText || 'Cancel',
					variant: options.variant || 'info',
					onConfirm: () => {
						closeConfirmDialog();
						resolve(true);
					},
					onCancel: () => {
						closeConfirmDialog();
						resolve(false);
					}
				}
			}));
		});
	}

	function closeConfirmDialog(): void {
		update((state) => ({ ...state, confirmDialog: null }));
	}

	// Reset
	function reset(): void {
		set(initialState);
	}

	return {
		subscribe,
		setLoading,
		openModal,
		closeModal,
		closeAllModals,
		openDrawer,
		closeDrawer,
		toggleSidebar,
		setSidebarOpen,
		setBottomNavVisible,
		toggleSearch,
		setSearchQuery,
		closeSearch,
		confirm,
		closeConfirmDialog,
		reset
	};
}

// ─────────────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────────────

export const uiStore = createUIStore();

// Derived stores
export const isLoading = derived(uiStore, ($ui) => $ui.isLoading);
export const loadingMessage = derived(uiStore, ($ui) => $ui.loadingMessage);
export const activeModals = derived(uiStore, ($ui) => $ui.activeModals);
export const activeDrawers = derived(uiStore, ($ui) => $ui.activeDrawers);
export const isSidebarOpen = derived(uiStore, ($ui) => $ui.isSidebarOpen);
export const isBottomNavVisible = derived(uiStore, ($ui) => $ui.isBottomNavVisible);
export const isSearchOpen = derived(uiStore, ($ui) => $ui.isSearchOpen);
export const searchQuery = derived(uiStore, ($ui) => $ui.searchQuery);
export const confirmDialog = derived(uiStore, ($ui) => $ui.confirmDialog);
