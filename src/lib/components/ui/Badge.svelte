<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'gray';
		size?: 'sm' | 'md';
		dot?: boolean;
		children: Snippet;
	}

	let {
		variant = 'gray',
		size = 'md',
		dot = false,
		children
	}: Props = $props();
</script>

<span class="badge badge-{variant} badge-{size}" class:has-dot={dot}>
	{#if dot}
		<span class="badge-dot"></span>
	{/if}
	{@render children()}
</span>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		font-weight: 500;
		border-radius: var(--radius-full);
		white-space: nowrap;
	}

	.badge-sm {
		padding: 2px var(--space-sm);
		font-size: var(--font-size-xs);
	}

	.badge-md {
		padding: var(--space-xs) var(--space-sm);
		font-size: var(--font-size-xs);
	}

	.badge-primary {
		background: var(--primary-100);
		color: var(--primary-700);
	}

	.badge-success {
		background: var(--success-50);
		color: var(--success-700);
	}

	.badge-warning {
		background: var(--warning-50);
		color: var(--warning-600);
	}

	.badge-danger {
		background: var(--danger-50);
		color: var(--danger-700);
	}

	.badge-info {
		background: var(--info-50);
		color: var(--info-600);
	}

	.badge-gray {
		background: var(--gray-100);
		color: var(--gray-700);
	}

	.badge-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: currentColor;
		flex-shrink: 0;
	}
</style>
