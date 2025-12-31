<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		subtitle?: string;
		href?: string;
		onclick?: () => void;
		avatar?: Snippet;
		leading?: Snippet;
		trailing?: Snippet;
		badge?: Snippet;
	}

	let {
		title,
		subtitle,
		href,
		onclick,
		avatar,
		leading,
		trailing,
		badge
	}: Props = $props();

	const isClickable = href || onclick;
</script>

{#if href}
	<a {href} class="list-item" class:clickable={isClickable}>
		{#if avatar}
			<div class="list-avatar">
				{@render avatar()}
			</div>
		{:else if leading}
			<div class="list-leading">
				{@render leading()}
			</div>
		{/if}

		<div class="list-content">
			<div class="list-title-row">
				<span class="list-title">{title}</span>
				{#if badge}
					<span class="list-badge">
						{@render badge()}
					</span>
				{/if}
			</div>
			{#if subtitle}
				<span class="list-subtitle">{subtitle}</span>
			{/if}
		</div>

		{#if trailing}
			<div class="list-trailing">
				{@render trailing()}
			</div>
		{:else if isClickable}
			<div class="list-chevron">
				<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
					<path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
				</svg>
			</div>
		{/if}
	</a>
{:else if onclick}
	<button class="list-item" class:clickable={isClickable} {onclick}>
		{#if avatar}
			<div class="list-avatar">
				{@render avatar()}
			</div>
		{:else if leading}
			<div class="list-leading">
				{@render leading()}
			</div>
		{/if}

		<div class="list-content">
			<div class="list-title-row">
				<span class="list-title">{title}</span>
				{#if badge}
					<span class="list-badge">
						{@render badge()}
					</span>
				{/if}
			</div>
			{#if subtitle}
				<span class="list-subtitle">{subtitle}</span>
			{/if}
		</div>

		{#if trailing}
			<div class="list-trailing">
				{@render trailing()}
			</div>
		{:else}
			<div class="list-chevron">
				<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
					<path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
				</svg>
			</div>
		{/if}
	</button>
{:else}
	<div class="list-item">
		{#if avatar}
			<div class="list-avatar">
				{@render avatar()}
			</div>
		{:else if leading}
			<div class="list-leading">
				{@render leading()}
			</div>
		{/if}

		<div class="list-content">
			<div class="list-title-row">
				<span class="list-title">{title}</span>
				{#if badge}
					<span class="list-badge">
						{@render badge()}
					</span>
				{/if}
			</div>
			{#if subtitle}
				<span class="list-subtitle">{subtitle}</span>
			{/if}
		</div>

		{#if trailing}
			<div class="list-trailing">
				{@render trailing()}
			</div>
		{/if}
	</div>
{/if}

<style>
	.list-item {
		display: flex;
		align-items: center;
		gap: var(--space-md);
		min-height: var(--touch-target);
		padding: var(--space-md);
		background: white;
		border: none;
		border-bottom: 1px solid var(--gray-100);
		text-decoration: none;
		color: inherit;
		width: 100%;
		text-align: left;
		font-family: inherit;
		cursor: default;
	}

	.list-item.clickable {
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.list-item.clickable:hover {
		background: var(--gray-50);
	}

	.list-item.clickable:active {
		background: var(--gray-100);
	}

	.list-avatar {
		width: 40px;
		height: 40px;
		border-radius: var(--radius-full);
		background: var(--gray-100);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		overflow: hidden;
	}

	.list-avatar :global(img) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.list-leading {
		flex-shrink: 0;
		color: var(--gray-500);
	}

	.list-leading :global(svg) {
		width: 24px;
		height: 24px;
	}

	.list-content {
		flex: 1;
		min-width: 0;
	}

	.list-title-row {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
	}

	.list-title {
		font-weight: 500;
		color: var(--gray-900);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.list-badge {
		flex-shrink: 0;
	}

	.list-subtitle {
		display: block;
		font-size: var(--font-size-sm);
		color: var(--gray-500);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		margin-top: 2px;
	}

	.list-trailing {
		flex-shrink: 0;
		text-align: right;
	}

	.list-chevron {
		flex-shrink: 0;
		color: var(--gray-400);
	}
</style>
