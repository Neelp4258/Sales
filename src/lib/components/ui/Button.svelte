<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		type?: 'button' | 'submit' | 'reset';
		variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'link';
		size?: 'sm' | 'md' | 'lg';
		disabled?: boolean;
		loading?: boolean;
		block?: boolean;
		iconOnly?: boolean;
		href?: string;
		onclick?: (e: MouseEvent) => void;
		children: Snippet;
		iconLeft?: Snippet;
		iconRight?: Snippet;
	}

	let {
		type = 'button',
		variant = 'primary',
		size = 'md',
		disabled = false,
		loading = false,
		block = false,
		iconOnly = false,
		href,
		onclick,
		children,
		iconLeft,
		iconRight
	}: Props = $props();

	const isDisabled = disabled || loading;
</script>

{#if href && !isDisabled}
	<a
		{href}
		class="btn btn-{variant} btn-{size}"
		class:btn-block={block}
		class:btn-icon={iconOnly}
		class:loading
	>
		{#if loading}
			<span class="spinner"></span>
		{:else}
			{#if iconLeft}
				<span class="icon-left">{@render iconLeft()}</span>
			{/if}
			{@render children()}
			{#if iconRight}
				<span class="icon-right">{@render iconRight()}</span>
			{/if}
		{/if}
	</a>
{:else}
	<button
		{type}
		class="btn btn-{variant} btn-{size}"
		class:btn-block={block}
		class:btn-icon={iconOnly}
		class:loading
		disabled={isDisabled}
		{onclick}
	>
		{#if loading}
			<span class="spinner"></span>
		{:else}
			{#if iconLeft}
				<span class="icon-left">{@render iconLeft()}</span>
			{/if}
			{@render children()}
			{#if iconRight}
				<span class="icon-right">{@render iconRight()}</span>
			{/if}
		{/if}
	</button>
{/if}

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-sm);
		font-family: inherit;
		font-weight: 500;
		border: none;
		border-radius: var(--radius-md);
		cursor: pointer;
		transition: all 0.15s ease;
		white-space: nowrap;
		user-select: none;
		-webkit-user-select: none;
		-webkit-tap-highlight-color: transparent;
		text-decoration: none;
	}

	.btn:active:not(:disabled) {
		transform: scale(0.98);
	}

	.btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
		transform: none;
	}

	/* Sizes */
	.btn-sm {
		min-height: 36px;
		padding: var(--space-xs) var(--space-md);
		font-size: var(--font-size-xs);
	}

	.btn-md {
		min-height: var(--touch-target);
		padding: var(--space-sm) var(--space-lg);
		font-size: var(--font-size-sm);
	}

	.btn-lg {
		min-height: 52px;
		padding: var(--space-md) var(--space-xl);
		font-size: var(--font-size-base);
	}

	/* Variants */
	.btn-primary {
		background: var(--primary-600);
		color: white;
	}
	.btn-primary:hover:not(:disabled) {
		background: var(--primary-700);
	}

	.btn-secondary {
		background: white;
		color: var(--gray-700);
		border: 1px solid var(--gray-300);
	}
	.btn-secondary:hover:not(:disabled) {
		background: var(--gray-50);
		border-color: var(--gray-400);
	}

	.btn-success {
		background: var(--success-600);
		color: white;
	}
	.btn-success:hover:not(:disabled) {
		background: var(--success-700);
	}

	.btn-danger {
		background: var(--danger-600);
		color: white;
	}
	.btn-danger:hover:not(:disabled) {
		background: var(--danger-700);
	}

	.btn-ghost {
		background: transparent;
		color: var(--gray-600);
	}
	.btn-ghost:hover:not(:disabled) {
		background: var(--gray-100);
	}

	.btn-link {
		background: transparent;
		color: var(--primary-600);
		padding: 0;
		min-height: auto;
	}
	.btn-link:hover:not(:disabled) {
		color: var(--primary-700);
		text-decoration: underline;
	}

	/* Modifiers */
	.btn-block {
		width: 100%;
	}

	.btn-icon {
		padding: 0;
	}
	.btn-icon.btn-sm { width: 36px; }
	.btn-icon.btn-md { width: var(--touch-target); }
	.btn-icon.btn-lg { width: 52px; }

	.loading {
		pointer-events: none;
	}

	.icon-left,
	.icon-right {
		display: flex;
		align-items: center;
	}

	.icon-left :global(svg),
	.icon-right :global(svg) {
		width: 1.25em;
		height: 1.25em;
	}

	.spinner {
		width: 1.25em;
		height: 1.25em;
		border: 2px solid currentColor;
		border-top-color: transparent;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}
</style>
