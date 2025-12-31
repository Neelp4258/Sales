<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { authStore, isAuthenticated, isInitialized } from '$lib/stores/auth';
	import { Toast, BottomNav } from '$lib/components/ui';
	import { page } from '$app/stores';

	let { children } = $props();

	onMount(() => {
		authStore.init();
	});

	// Pages that don't show bottom nav
	const noBottomNavPaths = ['/login', '/register', '/forgot-password'];
	const showBottomNav = $derived(
		$isAuthenticated && !noBottomNavPaths.includes($page.url.pathname)
	);
</script>

<svelte:head>
	<title>ERP - Sales & Inventory Management</title>
</svelte:head>

{#if !$isInitialized}
	<div class="loading-screen">
		<div class="spinner spinner-lg"></div>
		<p>Loading...</p>
	</div>
{:else}
	<div class="app-wrapper">
		{@render children()}

		{#if showBottomNav}
			<BottomNav />
		{/if}

		<Toast />
	</div>
{/if}

<style>
	.loading-screen {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		gap: var(--space-md);
		color: var(--gray-500);
	}

	.app-wrapper {
		min-height: 100vh;
		min-height: 100dvh;
	}
</style>
