<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		label: string;
		value: string | number;
		change?: number;
		changeLabel?: string;
		href?: string;
		icon?: Snippet;
	}

	let {
		label,
		value,
		change,
		changeLabel,
		href,
		icon
	}: Props = $props();

	const isPositive = change !== undefined && change >= 0;
</script>

{#if href}
	<a {href} class="stat-card stat-card-link">
		<div class="stat-header">
			<span class="stat-label">{label}</span>
			{#if icon}
				<span class="stat-icon">
					{@render icon()}
				</span>
			{/if}
		</div>
		<div class="stat-value">{value}</div>
		{#if change !== undefined}
			<div class="stat-change" class:positive={isPositive} class:negative={!isPositive}>
				{#if isPositive}
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
						<path fill-rule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z" clip-rule="evenodd" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
						<path fill-rule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clip-rule="evenodd" />
					</svg>
				{/if}
				<span>{Math.abs(change)}%</span>
				{#if changeLabel}
					<span class="change-label">{changeLabel}</span>
				{/if}
			</div>
		{/if}
	</a>
{:else}
	<div class="stat-card">
		<div class="stat-header">
			<span class="stat-label">{label}</span>
			{#if icon}
				<span class="stat-icon">
					{@render icon()}
				</span>
			{/if}
		</div>
		<div class="stat-value">{value}</div>
		{#if change !== undefined}
			<div class="stat-change" class:positive={isPositive} class:negative={!isPositive}>
				{#if isPositive}
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
						<path fill-rule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z" clip-rule="evenodd" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
						<path fill-rule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clip-rule="evenodd" />
					</svg>
				{/if}
				<span>{Math.abs(change)}%</span>
				{#if changeLabel}
					<span class="change-label">{changeLabel}</span>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	.stat-card {
		padding: var(--space-md);
		background: white;
		border-radius: var(--radius-lg);
		border: 1px solid var(--gray-200);
	}

	.stat-card-link {
		display: block;
		text-decoration: none;
		transition: border-color 0.15s ease, box-shadow 0.15s ease;
	}

	.stat-card-link:hover {
		border-color: var(--primary-300);
		box-shadow: var(--shadow-md);
	}

	.stat-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: var(--space-xs);
	}

	.stat-label {
		font-size: var(--font-size-sm);
		color: var(--gray-500);
	}

	.stat-icon {
		color: var(--gray-400);
	}

	.stat-icon :global(svg) {
		width: 20px;
		height: 20px;
	}

	.stat-value {
		font-size: var(--font-size-2xl);
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--gray-900);
		line-height: 1.2;
	}

	.stat-change {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		margin-top: var(--space-xs);
		font-size: var(--font-size-sm);
		font-weight: 500;
	}

	.stat-change.positive {
		color: var(--success-600);
	}

	.stat-change.negative {
		color: var(--danger-600);
	}

	.change-label {
		color: var(--gray-500);
		font-weight: 400;
		margin-left: var(--space-xs);
	}
</style>
