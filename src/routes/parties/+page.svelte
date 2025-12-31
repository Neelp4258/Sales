<script lang="ts">
	import { TopNav, Card, ListItem, Badge, Input } from '$lib/components/ui';
	import { formatMoney } from '$lib/types/common';

	let activeTab = $state<'clients' | 'vendors'>('clients');
	let searchQuery = $state('');

	// Sample data
	const clients = [
		{ id: '1', code: 'CLT0001', name: 'ABC Traders', phone: '9876543210', balance: 45600000, city: 'Mumbai' },
		{ id: '2', code: 'CLT0002', name: 'XYZ Corporation', phone: '9876543211', balance: 78900000, city: 'Delhi' },
		{ id: '3', code: 'CLT0003', name: 'Quick Mart Ltd', phone: '9876543212', balance: -15000000, city: 'Bangalore' },
		{ id: '4', code: 'CLT0004', name: 'Super Store', phone: '9876543213', balance: 56700000, city: 'Chennai' },
		{ id: '5', code: 'CLT0005', name: 'Metro Supplies', phone: '9876543214', balance: 0, city: 'Hyderabad' }
	];

	const vendors = [
		{ id: '1', code: 'VND0001', name: 'Prime Suppliers', phone: '9123456780', balance: 23400000, city: 'Mumbai' },
		{ id: '2', code: 'VND0002', name: 'Global Materials', phone: '9123456781', balance: 56700000, city: 'Pune' },
		{ id: '3', code: 'VND0003', name: 'Quality Parts Co', phone: '9123456782', balance: 0, city: 'Delhi' }
	];

	const filteredParties = $derived(() => {
		const list = activeTab === 'clients' ? clients : vendors;
		if (!searchQuery) return list;
		const q = searchQuery.toLowerCase();
		return list.filter(p =>
			p.name.toLowerCase().includes(q) ||
			p.code.toLowerCase().includes(q) ||
			p.phone.includes(q)
		);
	});

	function getBalanceColor(balance: number, isClient: boolean): string {
		if (balance === 0) return 'var(--gray-500)';
		if (isClient) {
			return balance > 0 ? 'var(--success-600)' : 'var(--danger-600)';
		} else {
			return balance > 0 ? 'var(--danger-600)' : 'var(--success-600)';
		}
	}

	function getBalanceLabel(balance: number, isClient: boolean): string {
		if (balance === 0) return 'Settled';
		if (isClient) {
			return balance > 0 ? 'To Receive' : 'To Pay';
		} else {
			return balance > 0 ? 'To Pay' : 'To Receive';
		}
	}
</script>

<svelte:head>
	<title>Parties | ERP</title>
</svelte:head>

<TopNav title="Parties" showBack={false} />

<main class="page-content">
	<!-- Tab Navigation -->
	<div class="tabs">
		<button
			class="tab"
			class:active={activeTab === 'clients'}
			onclick={() => activeTab = 'clients'}
		>
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
				<path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
			</svg>
			Clients
		</button>
		<button
			class="tab"
			class:active={activeTab === 'vendors'}
			onclick={() => activeTab = 'vendors'}
		>
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
				<path fill-rule="evenodd" d="M4.25 2A2.25 2.25 0 002 4.25v11.5A2.25 2.25 0 004.25 18h11.5A2.25 2.25 0 0018 15.75V4.25A2.25 2.25 0 0015.75 2H4.25zm4.03 6.28a.75.75 0 00-1.06-1.06L4.97 9.47a.75.75 0 000 1.06l2.25 2.25a.75.75 0 001.06-1.06l-.97-.97h5.69a.75.75 0 000-1.5H7.28l.97-.97z" clip-rule="evenodd" />
			</svg>
			Vendors
		</button>
	</div>

	<!-- Search -->
	<div class="search-bar">
		<Input
			type="search"
			placeholder="Search by name, code, or phone..."
			bind:value={searchQuery}
			inputmode="search"
		/>
	</div>

	<!-- Party List -->
	<section class="list-section">
		<Card padding="none">
			{#each filteredParties() as party}
				<ListItem
					title={party.name}
					subtitle="{party.code} • {party.city}"
					href="/parties/{activeTab}/{party.id}"
				>
					{#snippet avatar()}
						<span class="avatar-text">
							{party.name.charAt(0)}
						</span>
					{/snippet}
					{#snippet trailing()}
						<div class="balance-info">
							<span
								class="balance-amount"
								style="color: {getBalanceColor(party.balance, activeTab === 'clients')}"
							>
								{formatMoney(Math.abs(party.balance))}
							</span>
							<span class="balance-label">{getBalanceLabel(party.balance, activeTab === 'clients')}</span>
						</div>
					{/snippet}
				</ListItem>
			{/each}

			{#if filteredParties().length === 0}
				<div class="empty-state">
					<p>No {activeTab} found</p>
				</div>
			{/if}
		</Card>
	</section>

	<!-- FAB -->
	<a href="/parties/{activeTab}/new" class="fab" aria-label="Add new {activeTab === 'clients' ? 'client' : 'vendor'}">
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
			<path fill-rule="evenodd" d="M12 3.75a.75.75 0 01.75.75v6.75h6.75a.75.75 0 010 1.5h-6.75v6.75a.75.75 0 01-1.5 0v-6.75H4.5a.75.75 0 010-1.5h6.75V4.5a.75.75 0 01.75-.75z" clip-rule="evenodd" />
		</svg>
	</a>
</main>

<style>
	.page-content {
		padding: var(--space-md);
		padding-top: calc(var(--nav-height) + var(--space-md));
		padding-bottom: calc(var(--bottom-nav-height) + var(--space-xl) + 60px);
	}

	.tabs {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--space-sm);
		margin-bottom: var(--space-md);
	}

	.tab {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-sm);
		padding: var(--space-md);
		background: white;
		border: 2px solid var(--gray-200);
		border-radius: var(--radius-lg);
		font-size: var(--font-size-sm);
		font-weight: 600;
		color: var(--gray-600);
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.tab.active {
		border-color: var(--primary-500);
		color: var(--primary-600);
		background: var(--primary-50);
	}

	.tab:active {
		transform: scale(0.98);
	}

	.search-bar {
		margin-bottom: var(--space-md);
	}

	.search-bar :global(.form-group) {
		margin-bottom: 0;
	}

	.list-section {
		margin-bottom: var(--space-lg);
	}

	.avatar-text {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		font-weight: 600;
		color: var(--primary-700);
		background: var(--primary-100);
		border-radius: var(--radius-full);
	}

	.balance-info {
		text-align: right;
	}

	.balance-amount {
		display: block;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.balance-label {
		display: block;
		font-size: var(--font-size-xs);
		color: var(--gray-500);
	}

	.empty-state {
		padding: var(--space-2xl);
		text-align: center;
		color: var(--gray-400);
	}

	.fab {
		position: fixed;
		bottom: calc(var(--bottom-nav-height) + var(--space-lg) + env(safe-area-inset-bottom, 0px));
		right: var(--space-md);
		width: 56px;
		height: 56px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--primary-600);
		color: white;
		border-radius: var(--radius-full);
		box-shadow: var(--shadow-lg);
		text-decoration: none;
		z-index: 50;
	}

	.fab:hover {
		transform: scale(1.05);
	}

	.fab:active {
		transform: scale(0.95);
	}
</style>
