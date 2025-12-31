<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import type { Snippet } from 'svelte';

	interface Props {
		open?: boolean;
		title?: string;
		position?: 'left' | 'right' | 'bottom';
		size?: 'sm' | 'md' | 'lg';
		closable?: boolean;
		onclose?: () => void;
		children: Snippet;
	}

	let {
		open = false,
		title = '',
		position = 'right',
		size = 'md',
		closable = true,
		onclose,
		children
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

	function getTransition(pos: string) {
		switch (pos) {
			case 'left': return { x: -300 };
			case 'right': return { x: 300 };
			case 'bottom': return { y: 300 };
			default: return { x: 300 };
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="drawer-backdrop"
		transition:fade={{ duration: 150 }}
		onclick={handleBackdropClick}
		role="dialog"
		aria-modal="true"
		aria-labelledby={title ? 'drawer-title' : undefined}
	>
		<div
			class="drawer drawer-{position} drawer-{size}"
			transition:fly={{ ...getTransition(position), duration: 200 }}
		>
			{#if title || closable}
				<div class="drawer-header">
					{#if title}
						<h2 id="drawer-title" class="drawer-title">{title}</h2>
					{/if}
					{#if closable}
						<button class="drawer-close" onclick={handleClose} aria-label="Close">
							<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
								<path fill-rule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clip-rule="evenodd" />
							</svg>
						</button>
					{/if}
				</div>
			{/if}

			<div class="drawer-body">
				{@render children()}
			</div>
		</div>
	</div>
{/if}

<style>
	.drawer-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: var(--z-modal-backdrop);
	}

	.drawer {
		position: fixed;
		display: flex;
		flex-direction: column;
		background: white;
		overflow: hidden;
	}

	/* Positions */
	.drawer-left {
		top: 0;
		left: 0;
		bottom: 0;
	}

	.drawer-right {
		top: 0;
		right: 0;
		bottom: 0;
	}

	.drawer-bottom {
		left: 0;
		right: 0;
		bottom: 0;
		border-radius: var(--radius-xl) var(--radius-xl) 0 0;
	}

	/* Sizes for left/right */
	.drawer-left.drawer-sm,
	.drawer-right.drawer-sm {
		width: min(280px, 80vw);
	}

	.drawer-left.drawer-md,
	.drawer-right.drawer-md {
		width: min(360px, 85vw);
	}

	.drawer-left.drawer-lg,
	.drawer-right.drawer-lg {
		width: min(480px, 90vw);
	}

	/* Sizes for bottom */
	.drawer-bottom.drawer-sm {
		max-height: 40vh;
	}

	.drawer-bottom.drawer-md {
		max-height: 60vh;
	}

	.drawer-bottom.drawer-lg {
		max-height: 85vh;
	}

	.drawer-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-md);
		border-bottom: 1px solid var(--gray-200);
		flex-shrink: 0;
	}

	.drawer-title {
		font-size: var(--font-size-lg);
		font-weight: 600;
		color: var(--gray-900);
		margin: 0;
	}

	.drawer-close {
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

	.drawer-close:hover {
		background: var(--gray-100);
		color: var(--gray-700);
	}

	.drawer-body {
		flex: 1;
		padding: var(--space-md);
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
	}
</style>
