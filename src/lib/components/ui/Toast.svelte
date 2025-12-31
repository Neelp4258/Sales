<script lang="ts">
	import { toasts, toastStore } from '$lib/stores/toast';
	import { fly } from 'svelte/transition';

	const icons = {
		success: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" /></svg>`,
		error: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clip-rule="evenodd" /></svg>`,
		warning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clip-rule="evenodd" /></svg>`,
		info: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z" clip-rule="evenodd" /></svg>`
	};
</script>

<div class="toast-container" role="region" aria-label="Notifications">
	{#each $toasts as toast (toast.id)}
		<div
			class="toast toast-{toast.type}"
			role="alert"
			transition:fly={{ y: -20, duration: 200 }}
		>
			<span class="toast-icon">
				{@html icons[toast.type]}
			</span>
			<div class="toast-content">
				{#if toast.title}
					<span class="toast-title">{toast.title}</span>
				{/if}
				<span class="toast-message">{toast.message}</span>
			</div>
			{#if toast.dismissible}
				<button
					class="toast-dismiss"
					onclick={() => toastStore.dismiss(toast.id)}
					aria-label="Dismiss notification"
				>
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
						<path fill-rule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clip-rule="evenodd" />
					</svg>
				</button>
			{/if}
		</div>
	{/each}
</div>

<style>
	.toast-container {
		position: fixed;
		top: calc(var(--nav-height) + var(--space-sm));
		left: var(--space-sm);
		right: var(--space-sm);
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		z-index: var(--z-toast);
		pointer-events: none;
	}

	.toast {
		display: flex;
		align-items: flex-start;
		gap: var(--space-sm);
		padding: var(--space-md);
		background: white;
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-lg);
		border-left: 4px solid;
		pointer-events: auto;
	}

	.toast-success {
		border-color: var(--success-500);
	}

	.toast-error {
		border-color: var(--danger-500);
	}

	.toast-warning {
		border-color: var(--warning-500);
	}

	.toast-info {
		border-color: var(--info-500);
	}

	.toast-icon {
		flex-shrink: 0;
		width: 24px;
		height: 24px;
	}

	.toast-success .toast-icon { color: var(--success-500); }
	.toast-error .toast-icon { color: var(--danger-500); }
	.toast-warning .toast-icon { color: var(--warning-500); }
	.toast-info .toast-icon { color: var(--info-500); }

	.toast-icon :global(svg) {
		width: 100%;
		height: 100%;
	}

	.toast-content {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.toast-title {
		font-weight: 600;
		font-size: var(--font-size-sm);
		color: var(--gray-900);
	}

	.toast-message {
		font-size: var(--font-size-sm);
		color: var(--gray-600);
		line-height: 1.4;
	}

	.toast-dismiss {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border: none;
		background: transparent;
		color: var(--gray-400);
		border-radius: var(--radius-sm);
		cursor: pointer;
		margin: -4px -4px -4px 0;
	}

	.toast-dismiss:hover {
		background: var(--gray-100);
		color: var(--gray-600);
	}

	@media (min-width: 640px) {
		.toast-container {
			left: auto;
			right: var(--space-md);
			max-width: 400px;
		}
	}
</style>
