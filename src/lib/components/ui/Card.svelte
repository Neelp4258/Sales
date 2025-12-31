<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		padding?: 'none' | 'sm' | 'md' | 'lg';
		shadow?: 'none' | 'sm' | 'md' | 'lg';
		hover?: boolean;
		clickable?: boolean;
		onclick?: () => void;
		children: Snippet;
		header?: Snippet;
		footer?: Snippet;
	}

	let {
		padding = 'md',
		shadow = 'sm',
		hover = false,
		clickable = false,
		onclick,
		children,
		header,
		footer
	}: Props = $props();
</script>

{#if clickable}
	<button
		class="card padding-{padding} shadow-{shadow}"
		class:hover
		class:clickable
		{onclick}
	>
		{#if header}
			<div class="card-header">
				{@render header()}
			</div>
		{/if}
		<div class="card-body">
			{@render children()}
		</div>
		{#if footer}
			<div class="card-footer">
				{@render footer()}
			</div>
		{/if}
	</button>
{:else}
	<div
		class="card padding-{padding} shadow-{shadow}"
		class:hover
	>
		{#if header}
			<div class="card-header">
				{@render header()}
			</div>
		{/if}
		<div class="card-body">
			{@render children()}
		</div>
		{#if footer}
			<div class="card-footer">
				{@render footer()}
			</div>
		{/if}
	</div>
{/if}

<style>
	.card {
		background: white;
		border-radius: var(--radius-lg);
		border: 1px solid var(--gray-200);
		overflow: hidden;
		width: 100%;
		text-align: left;
	}

	.clickable {
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.clickable:active {
		transform: scale(0.99);
	}

	.hover:hover {
		border-color: var(--gray-300);
	}

	.shadow-none { box-shadow: none; }
	.shadow-sm { box-shadow: var(--shadow-sm); }
	.shadow-md { box-shadow: var(--shadow-md); }
	.shadow-lg { box-shadow: var(--shadow-lg); }

	.card-header {
		border-bottom: 1px solid var(--gray-100);
	}

	.padding-none .card-header,
	.padding-none .card-body,
	.padding-none .card-footer {
		padding: 0;
	}

	.padding-sm .card-header,
	.padding-sm .card-body,
	.padding-sm .card-footer {
		padding: var(--space-sm);
	}

	.padding-md .card-header,
	.padding-md .card-body,
	.padding-md .card-footer {
		padding: var(--space-md);
	}

	.padding-lg .card-header,
	.padding-lg .card-body,
	.padding-lg .card-footer {
		padding: var(--space-lg);
	}

	.card-footer {
		border-top: 1px solid var(--gray-100);
		background: var(--gray-50);
	}
</style>
