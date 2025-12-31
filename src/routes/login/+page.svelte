<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { authStore, authError, isLoading } from '$lib/stores/auth';
	import { Button, Input, Card } from '$lib/components/ui';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);

	async function handleSubmit(e: Event) {
		e.preventDefault();

		try {
			await authStore.signIn(email, password);
			const redirect = $page.url.searchParams.get('redirect') || '/dashboard';
			goto(redirect);
		} catch {
			// Error is handled by the store
		}
	}

	function togglePassword() {
		showPassword = !showPassword;
	}
</script>

<svelte:head>
	<title>Login | ERP</title>
</svelte:head>

<div class="login-page">
	<div class="login-container">
		<div class="login-header">
			<div class="logo">
				<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="48" height="48">
					<path d="M11.584 2.376a.75.75 0 01.832 0l9 6a.75.75 0 11-.832 1.248L12 3.901 3.416 9.624a.75.75 0 01-.832-1.248l9-6z" />
					<path fill-rule="evenodd" d="M20.25 10.332v9.918H21a.75.75 0 010 1.5H3a.75.75 0 010-1.5h.75v-9.918a.75.75 0 01.634-.74A49.109 49.109 0 0112 9c2.59 0 5.134.202 7.616.592a.75.75 0 01.634.74zm-7.5 2.418a.75.75 0 00-1.5 0v6.75a.75.75 0 001.5 0v-6.75zm3-.75a.75.75 0 01.75.75v6.75a.75.75 0 01-1.5 0v-6.75a.75.75 0 01.75-.75zM9 12.75a.75.75 0 00-1.5 0v6.75a.75.75 0 001.5 0v-6.75z" clip-rule="evenodd" />
				</svg>
			</div>
			<h1>Welcome Back</h1>
			<p>Sign in to your account to continue</p>
		</div>

		<Card>
			<form onsubmit={handleSubmit}>
				{#if $authError}
					<div class="error-alert">
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
							<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
						</svg>
						<span>{$authError}</span>
						<button type="button" class="error-dismiss" onclick={() => authStore.clearError()}>
							<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
								<path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
							</svg>
						</button>
					</div>
				{/if}

				<Input
					type="email"
					name="email"
					label="Email Address"
					placeholder="you@company.com"
					bind:value={email}
					required
					autocomplete="email"
				/>

				<div class="password-field">
					<Input
						type={showPassword ? 'text' : 'password'}
						name="password"
						label="Password"
						placeholder="Enter your password"
						bind:value={password}
						required
						autocomplete="current-password"
					/>
					<button type="button" class="toggle-password" onclick={togglePassword}>
						{#if showPassword}
							<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
								<path fill-rule="evenodd" d="M3.28 2.22a.75.75 0 00-1.06 1.06l14.5 14.5a.75.75 0 101.06-1.06l-1.745-1.745a10.029 10.029 0 003.3-4.38 1.651 1.651 0 000-1.185A10.004 10.004 0 009.999 3a9.956 9.956 0 00-4.744 1.194L3.28 2.22zM7.752 6.69l1.092 1.092a2.5 2.5 0 013.374 3.373l1.091 1.092a4 4 0 00-5.557-5.557z" clip-rule="evenodd" />
								<path d="M10.748 13.93l2.523 2.523a9.987 9.987 0 01-3.27.547c-4.258 0-7.894-2.66-9.337-6.41a1.651 1.651 0 010-1.186A10.007 10.007 0 012.839 6.02L6.07 9.252a4 4 0 004.678 4.678z" />
							</svg>
						{:else}
							<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
								<path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
								<path fill-rule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd" />
							</svg>
						{/if}
					</button>
				</div>

				<div class="form-footer">
					<a href="/forgot-password" class="forgot-link">Forgot password?</a>
				</div>

				<Button type="submit" variant="primary" block loading={$isLoading}>
					Sign In
				</Button>
			</form>
		</Card>

		<p class="register-link">
			Don't have an account? <a href="/register">Contact Admin</a>
		</p>
	</div>
</div>

<style>
	.login-page {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--space-md);
		background: linear-gradient(135deg, var(--primary-50) 0%, var(--gray-100) 100%);
	}

	.login-container {
		width: 100%;
		max-width: 400px;
	}

	.login-header {
		text-align: center;
		margin-bottom: var(--space-xl);
	}

	.logo {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 72px;
		height: 72px;
		background: var(--primary-600);
		color: white;
		border-radius: var(--radius-xl);
		margin-bottom: var(--space-md);
	}

	.login-header h1 {
		font-size: var(--font-size-2xl);
		color: var(--gray-900);
		margin-bottom: var(--space-xs);
	}

	.login-header p {
		color: var(--gray-500);
		margin: 0;
	}

	.error-alert {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		padding: var(--space-sm) var(--space-md);
		background: var(--danger-50);
		color: var(--danger-700);
		border-radius: var(--radius-md);
		margin-bottom: var(--space-md);
		font-size: var(--font-size-sm);
	}

	.error-alert span {
		flex: 1;
	}

	.error-dismiss {
		display: flex;
		padding: 4px;
		background: transparent;
		border: none;
		color: var(--danger-500);
		cursor: pointer;
		border-radius: var(--radius-sm);
	}

	.error-dismiss:hover {
		background: var(--danger-100);
	}

	.password-field {
		position: relative;
	}

	.toggle-password {
		position: absolute;
		right: 12px;
		top: 34px;
		display: flex;
		padding: 8px;
		background: transparent;
		border: none;
		color: var(--gray-400);
		cursor: pointer;
		border-radius: var(--radius-sm);
	}

	.toggle-password:hover {
		color: var(--gray-600);
	}

	.form-footer {
		display: flex;
		justify-content: flex-end;
		margin-bottom: var(--space-lg);
	}

	.forgot-link {
		font-size: var(--font-size-sm);
		color: var(--primary-600);
	}

	.forgot-link:hover {
		color: var(--primary-700);
	}

	.register-link {
		text-align: center;
		margin-top: var(--space-lg);
		color: var(--gray-500);
		font-size: var(--font-size-sm);
	}

	.register-link a {
		color: var(--primary-600);
		font-weight: 500;
	}
</style>
