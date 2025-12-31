<script lang="ts">
	import { goto } from '$app/navigation';
	import { isAuthenticated, isInitialized } from '$lib/stores/auth';

	$effect(() => {
		if ($isInitialized) {
			if ($isAuthenticated) {
				goto('/dashboard');
			} else {
				goto('/login');
			}
		}
	});
</script>

<div class="redirect-screen">
	<div class="spinner spinner-lg"></div>
	<p>Redirecting...</p>
</div>

<style>
	.redirect-screen {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		gap: var(--space-md);
		color: var(--gray-500);
	}
</style>
