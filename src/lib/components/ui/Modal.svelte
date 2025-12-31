<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import type { Snippet } from 'svelte';

	interface Props {
		open?: boolean;
		title?: string;
		size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
		closable?: boolean;
		onclose?: () => void;
		children: Snippet;
		footer?: Snippet;
	}

	let {
		open = false,
		title = '',
		size = 'md',
		closable = true,
		onclose,
		children,
		footer
	}: Props = $props();

	function handleClose() {
		if (closable) {
			onclose?.();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && closable) {
			handleClose();
		}
	}

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget && closable) {
			handleClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="modal-backdrop"
		transition:fade={{ duration: 150 }}
		onclick={handleBackdropClick}
		role="dialog"
		aria-modal="true"
		aria-labelledby={title ? 'modal-title' : undefined}
	>
		<div
			class="modal modal-{size}"
			transition:fly={{ y: 20, duration: 200 }}
		>
			{#if title || closable}
				<div class="modal-header">
					{#if title}
						<h2 id="modal-title" class="modal-title">{title}</h2>
					{/if}
					{#if closable}
						<button class="modal-close" onclick={handleClose} aria-label="Close">
							<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
								<path fill-rule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clip-rule="evenodd" />
							</svg>
						</button>
					{/if}
				</div>
			{/if}

			<div class="modal-body">
				{@render children()}
			</div>

			{#if footer}
				<div class="modal-footer">
					{@render footer()}
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		background: rgba(0, 0, 0, 0.5);
		z-index: var(--z-modal-backdrop);
		padding: 0;
	}

	.modal {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-height: 90vh;
		max-height: 90dvh;
		background: white;
		border-radius: var(--radius-xl) var(--radius-xl) 0 0;
		overflow: hidden;
	}

	.modal-sm { max-width: 400px; }
	.modal-md { max-width: 500px; }
	.modal-lg { max-width: 700px; }
	.modal-xl { max-width: 900px; }
	.modal-full {
		max-width: 100%;
		max-height: 100%;
		height: 100%;
		border-radius: 0;
	}

	.modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-md);
		border-bottom: 1px solid var(--gray-200);
		flex-shrink: 0;
	}

	.modal-title {
		font-size: var(--font-size-lg);
		font-weight: 600;
		color: var(--gray-900);
		margin: 0;
	}

	.modal-close {
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--touch-target);
		height: var(--touch-target);
		margin: calc(var(--space-md) * -0.5);
		margin-left: var(--space-sm);
		border: none;
		background: transparent;
		color: var(--gray-500);
		border-radius: var(--radius-full);
		cursor: pointer;
	}

	.modal-close:hover {
		background: var(--gray-100);
		color: var(--gray-700);
	}

	.modal-body {
		flex: 1;
		padding: var(--space-md);
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
	}

	.modal-footer {
		display: flex;
		justify-content: flex-end;
		gap: var(--space-sm);
		padding: var(--space-md);
		border-top: 1px solid var(--gray-200);
		flex-shrink: 0;
	}

	@media (min-width: 640px) {
		.modal-backdrop {
			align-items: center;
			padding: var(--space-lg);
		}

		.modal {
			border-radius: var(--radius-xl);
		}
	}
</style>
