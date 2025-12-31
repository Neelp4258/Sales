<script lang="ts">
	import { user } from '$lib/stores/auth';
	import { uiStore } from '$lib/stores/ui';

	export let title: string = 'ERP';
	export let showBack: boolean = false;
	export let showSearch: boolean = true;
	export let showMenu: boolean = true;

	function goBack() {
		history.back();
	}
</script>

<header class="top-nav">
	<div class="nav-left">
		{#if showBack}
			<button class="nav-btn" onclick={goBack} aria-label="Go back">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="24" height="24">
					<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
				</svg>
			</button>
		{:else if showMenu}
			<button class="nav-btn" onclick={() => uiStore.toggleSidebar()} aria-label="Open menu">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="24" height="24">
					<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
				</svg>
			</button>
		{/if}
	</div>

	<h1 class="nav-title">{title}</h1>

	<div class="nav-right">
		{#if showSearch}
			<button class="nav-btn" onclick={() => uiStore.toggleSearch()} aria-label="Search">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="24" height="24">
					<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
				</svg>
			</button>
		{/if}

		{#if $user}
			<a href="/settings/profile" class="avatar-btn" aria-label="Profile">
				{#if $user.photoURL}
					<img src={$user.photoURL} alt={$user.displayName} class="avatar-img" />
				{:else}
					<span class="avatar-text">{$user.displayName.charAt(0).toUpperCase()}</span>
				{/if}
			</a>
		{/if}
	</div>
</header>

<style>
	.top-nav {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: var(--nav-height, 4rem);
		padding: 0 var(--space-sm);
		background: white;
		border-bottom: 1px solid var(--gray-200);
		z-index: var(--z-sticky);
	}

	.nav-left,
	.nav-right {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
		min-width: 80px;
	}

	.nav-right {
		justify-content: flex-end;
	}

	.nav-title {
		font-size: var(--font-size-lg);
		font-weight: 600;
		color: var(--gray-900);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		text-align: center;
		flex: 1;
		margin: 0;
	}

	.nav-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--touch-target);
		height: var(--touch-target);
		border: none;
		background: transparent;
		color: var(--gray-700);
		border-radius: var(--radius-full);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.nav-btn:hover {
		background: var(--gray-100);
	}

	.nav-btn:active {
		background: var(--gray-200);
	}

	.avatar-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: var(--radius-full);
		background: var(--primary-100);
		color: var(--primary-700);
		font-weight: 600;
		font-size: var(--font-size-sm);
		text-decoration: none;
		overflow: hidden;
	}

	.avatar-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.avatar-text {
		line-height: 1;
	}

	@media (min-width: 768px) {
		.top-nav {
			padding: 0 var(--space-lg);
		}
	}
</style>
