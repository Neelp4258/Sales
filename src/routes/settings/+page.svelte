<script lang="ts">
	import { TopNav, Card, ListItem } from '$lib/components/ui';
	import { user, authStore } from '$lib/stores/auth';
	import { goto } from '$app/navigation';

	async function handleLogout() {
		await authStore.signOut();
		goto('/login');
	}

	const settingsSections = [
		{
			title: 'Company',
			items: [
				{ name: 'Company Profile', href: '/settings/company', icon: 'building' },
				{ name: 'Invoice Settings', href: '/settings/invoice', icon: 'document' },
				{ name: 'Tax Settings', href: '/settings/tax', icon: 'percent' }
			]
		},
		{
			title: 'Users & Permissions',
			items: [
				{ name: 'User Management', href: '/settings/users', icon: 'users' },
				{ name: 'Roles & Permissions', href: '/settings/roles', icon: 'shield' }
			]
		},
		{
			title: 'Preferences',
			items: [
				{ name: 'Inventory Settings', href: '/settings/inventory', icon: 'box' },
				{ name: 'Notification Settings', href: '/settings/notifications', icon: 'bell' },
				{ name: 'Backup & Export', href: '/settings/backup', icon: 'download' }
			]
		},
		{
			title: 'System',
			items: [
				{ name: 'Audit Logs', href: '/settings/audit', icon: 'log' },
				{ name: 'Financial Year', href: '/settings/financial-year', icon: 'calendar' }
			]
		}
	];

	function getIcon(icon: string): string {
		const icons: Record<string, string> = {
			building: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M4.5 2.25a.75.75 0 000 1.5v16.5h-.75a.75.75 0 000 1.5h16.5a.75.75 0 000-1.5h-.75V3.75a.75.75 0 000-1.5h-15zM9 6a.75.75 0 000 1.5h1.5a.75.75 0 000-1.5H9zm-.75 3.75A.75.75 0 019 9h1.5a.75.75 0 010 1.5H9a.75.75 0 01-.75-.75zM9 12a.75.75 0 000 1.5h1.5a.75.75 0 000-1.5H9zm3.75-5.25A.75.75 0 0113.5 6H15a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zM13.5 9a.75.75 0 000 1.5H15A.75.75 0 0015 9h-1.5zm-.75 3.75a.75.75 0 01.75-.75H15a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zM9 19.5v-2.25a.75.75 0 01.75-.75h4.5a.75.75 0 01.75.75v2.25a.75.75 0 01-.75.75h-4.5A.75.75 0 019 19.5z" clip-rule="evenodd" /></svg>`,
			document: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a1.875 1.875 0 01-1.875-1.875V5.25A3.75 3.75 0 009 1.5H5.625z" clip-rule="evenodd" /></svg>`,
			percent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM9 7.5A1.5 1.5 0 007.5 9v.75c0 .414.336.75.75.75h.75a.75.75 0 00.75-.75V9A1.5 1.5 0 009 7.5zm.75 4.5a.75.75 0 00-1.28-.53l-3 3a.75.75 0 001.06 1.06l3-3a.75.75 0 00.22-.53zm3.75-1.5A1.5 1.5 0 0015 12v.75c0 .414-.336.75-.75.75h-.75a.75.75 0 01-.75-.75V12a1.5 1.5 0 011.5-1.5h.75z" clip-rule="evenodd" /></svg>`,
			users: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M8.25 6.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM15.75 9.75a3 3 0 116 0 3 3 0 01-6 0zM2.25 9.75a3 3 0 116 0 3 3 0 01-6 0zM6.31 15.117A6.745 6.745 0 0112 12a6.745 6.745 0 016.709 7.498.75.75 0 01-.372.568A12.696 12.696 0 0112 21.75c-2.305 0-4.47-.612-6.337-1.684a.75.75 0 01-.372-.568 6.787 6.787 0 011.019-4.38z" clip-rule="evenodd" /></svg>`,
			shield: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clip-rule="evenodd" /></svg>`,
			box: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3.375 3C2.339 3 1.5 3.84 1.5 4.875v.75c0 1.036.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875v-.75C22.5 3.839 21.66 3 20.625 3H3.375z" /></svg>`,
			bell: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M5.25 9a6.75 6.75 0 0113.5 0v.75c0 2.123.8 4.057 2.118 5.52a.75.75 0 01-.297 1.206c-1.544.57-3.16.99-4.831 1.243a3.75 3.75 0 11-7.48 0 24.585 24.585 0 01-4.831-1.244.75.75 0 01-.298-1.205A8.217 8.217 0 005.25 9.75V9zm4.502 8.9a2.25 2.25 0 104.496 0 25.057 25.057 0 01-4.496 0z" clip-rule="evenodd" /></svg>`,
			download: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 2.25a.75.75 0 01.75.75v11.69l3.22-3.22a.75.75 0 111.06 1.06l-4.5 4.5a.75.75 0 01-1.06 0l-4.5-4.5a.75.75 0 111.06-1.06l3.22 3.22V3a.75.75 0 01.75-.75zm-9 13.5a.75.75 0 01.75.75v2.25a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5V16.5a.75.75 0 011.5 0v2.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V16.5a.75.75 0 01.75-.75z" clip-rule="evenodd" /></svg>`,
			log: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M3 6a3 3 0 013-3h12a3 3 0 013 3v12a3 3 0 01-3 3H6a3 3 0 01-3-3V6zm4.5 7.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5h4.5a.75.75 0 000-1.5h-4.5zm-.75-6a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75z" clip-rule="evenodd" /></svg>`,
			calendar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12.75 12.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM7.5 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM8.25 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM9.75 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM10.5 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM12.75 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM14.25 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM15 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM16.5 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM15 12.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM16.5 13.5a.75.75 0 100-1.5.75.75 0 000 1.5z" /><path fill-rule="evenodd" d="M6.75 2.25A.75.75 0 017.5 3v1.5h9V3A.75.75 0 0118 3v1.5h.75a3 3 0 013 3v11.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V7.5a3 3 0 013-3H6V3a.75.75 0 01.75-.75zm13.5 9a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5v7.5a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5v-7.5z" clip-rule="evenodd" /></svg>`
		};
		return icons[icon] || icons.document;
	}
</script>

<svelte:head>
	<title>Settings | ERP</title>
</svelte:head>

<TopNav title="Settings" showBack={false} showSearch={false} />

<main class="page-content">
	<!-- User Profile Card -->
	<Card>
		<a href="/settings/profile" class="profile-card">
			<div class="profile-avatar">
				{#if $user?.photoURL}
					<img src={$user.photoURL} alt={$user.displayName} />
				{:else}
					<span>{$user?.displayName?.charAt(0).toUpperCase() || 'U'}</span>
				{/if}
			</div>
			<div class="profile-info">
				<span class="profile-name">{$user?.displayName || 'User'}</span>
				<span class="profile-role">{$user?.roleName || 'User'}</span>
			</div>
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" class="chevron">
				<path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
			</svg>
		</a>
	</Card>

	<!-- Settings Sections -->
	{#each settingsSections as section}
		<section class="settings-section">
			<h2 class="section-title">{section.title}</h2>
			<Card padding="none">
				{#each section.items as item}
					<ListItem title={item.name} href={item.href}>
						{#snippet leading()}
							<span class="item-icon">
								{@html getIcon(item.icon)}
							</span>
						{/snippet}
					</ListItem>
				{/each}
			</Card>
		</section>
	{/each}

	<!-- Logout Button -->
	<section class="logout-section">
		<button class="logout-btn" onclick={handleLogout}>
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
				<path fill-rule="evenodd" d="M7.5 3.75A1.5 1.5 0 006 5.25v13.5a1.5 1.5 0 001.5 1.5h6a1.5 1.5 0 001.5-1.5V15a.75.75 0 011.5 0v3.75a3 3 0 01-3 3h-6a3 3 0 01-3-3V5.25a3 3 0 013-3h6a3 3 0 013 3V9A.75.75 0 0115 9V5.25a1.5 1.5 0 00-1.5-1.5h-6zm10.72 4.72a.75.75 0 011.06 0l3 3a.75.75 0 010 1.06l-3 3a.75.75 0 11-1.06-1.06l1.72-1.72H9a.75.75 0 010-1.5h10.94l-1.72-1.72a.75.75 0 010-1.06z" clip-rule="evenodd" />
			</svg>
			Sign Out
		</button>
	</section>

	<p class="version">Version 1.0.0</p>
</main>

<style>
	.page-content {
		padding: var(--space-md);
		padding-top: calc(var(--nav-height) + var(--space-md));
		padding-bottom: calc(var(--bottom-nav-height) + var(--space-xl));
	}

	.profile-card {
		display: flex;
		align-items: center;
		gap: var(--space-md);
		text-decoration: none;
		color: inherit;
	}

	.profile-avatar {
		width: 56px;
		height: 56px;
		border-radius: var(--radius-full);
		background: var(--primary-100);
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	.profile-avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.profile-avatar span {
		font-size: var(--font-size-xl);
		font-weight: 600;
		color: var(--primary-700);
	}

	.profile-info {
		flex: 1;
	}

	.profile-name {
		display: block;
		font-weight: 600;
		color: var(--gray-900);
	}

	.profile-role {
		display: block;
		font-size: var(--font-size-sm);
		color: var(--gray-500);
	}

	.chevron {
		color: var(--gray-400);
	}

	.settings-section {
		margin-top: var(--space-lg);
	}

	.section-title {
		font-size: var(--font-size-sm);
		font-weight: 600;
		color: var(--gray-500);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		margin-bottom: var(--space-sm);
		padding-left: var(--space-xs);
	}

	.item-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		background: var(--gray-100);
		color: var(--gray-600);
		border-radius: var(--radius-md);
	}

	.item-icon :global(svg) {
		width: 20px;
		height: 20px;
	}

	.logout-section {
		margin-top: var(--space-xl);
	}

	.logout-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-sm);
		width: 100%;
		padding: var(--space-md);
		background: white;
		border: 1px solid var(--danger-300);
		border-radius: var(--radius-lg);
		color: var(--danger-600);
		font-size: var(--font-size-base);
		font-weight: 500;
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.logout-btn:hover {
		background: var(--danger-50);
		border-color: var(--danger-400);
	}

	.logout-btn:active {
		transform: scale(0.98);
	}

	.version {
		text-align: center;
		margin-top: var(--space-lg);
		font-size: var(--font-size-xs);
		color: var(--gray-400);
	}
</style>
