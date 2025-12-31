<script lang="ts">
	import { TopNav, Card, ListItem, Badge, Button } from '$lib/components/ui';
	import { formatMoney } from '$lib/types/common';

	// Sample data
	const tabs = ['Invoices', 'Orders', 'Quotations'];
	let activeTab = $state('Invoices');

	const invoices = [
		{ id: '1', number: 'INV-2425-00123', client: 'ABC Traders', amount: 45600000, status: 'paid', date: '2024-12-30' },
		{ id: '2', number: 'INV-2425-00122', client: 'XYZ Corporation', amount: 78900000, status: 'partial', date: '2024-12-29' },
		{ id: '3', number: 'INV-2425-00121', client: 'Quick Mart Ltd', amount: 23400000, status: 'unpaid', date: '2024-12-28' },
		{ id: '4', number: 'INV-2425-00120', client: 'Super Store', amount: 56700000, status: 'paid', date: '2024-12-27' },
		{ id: '5', number: 'INV-2425-00119', client: 'Metro Supplies', amount: 34500000, status: 'overdue', date: '2024-12-20' }
	];

	function getStatusVariant(status: string): 'success' | 'warning' | 'danger' | 'gray' {
		switch (status) {
			case 'paid': return 'success';
			case 'partial': return 'warning';
			case 'overdue': return 'danger';
			default: return 'gray';
		}
	}

	function formatDate(dateStr: string): string {
		return new Date(dateStr).toLocaleDateString('en-IN', {
			day: '2-digit',
			month: 'short'
		});
	}
</script>

<svelte:head>
	<title>Sales | ERP</title>
</svelte:head>

<TopNav title="Sales" showBack={false} />

<main class="page-content">
	<!-- Summary Cards -->
	<section class="summary-row">
		<div class="summary-card">
			<span class="summary-label">Today</span>
			<span class="summary-value">{formatMoney(12500000)}</span>
		</div>
		<div class="summary-card">
			<span class="summary-label">This Month</span>
			<span class="summary-value">{formatMoney(458900000)}</span>
		</div>
		<div class="summary-card highlight">
			<span class="summary-label">Outstanding</span>
			<span class="summary-value">{formatMoney(234500000)}</span>
		</div>
	</section>

	<!-- Tab Navigation -->
	<div class="tabs">
		{#each tabs as tab}
			<button
				class="tab"
				class:active={activeTab === tab}
				onclick={() => activeTab = tab}
			>
				{tab}
			</button>
		{/each}
	</div>

	<!-- Filter Bar -->
	<div class="filter-bar">
		<button class="filter-btn active">All</button>
		<button class="filter-btn">Unpaid</button>
		<button class="filter-btn">Overdue</button>
		<button class="filter-btn">This Week</button>
	</div>

	<!-- Invoice List -->
	<section class="list-section">
		<Card padding="none">
			{#each invoices as invoice}
				<ListItem
					title={invoice.client}
					subtitle="{invoice.number} • {formatDate(invoice.date)}"
					href="/sales/invoices/{invoice.id}"
				>
					{#snippet badge()}
						<Badge variant={getStatusVariant(invoice.status)} size="sm">
							{invoice.status}
						</Badge>
					{/snippet}
					{#snippet trailing()}
						<span class="amount">{formatMoney(invoice.amount)}</span>
					{/snippet}
				</ListItem>
			{/each}
		</Card>
	</section>

	<!-- FAB -->
	<a href="/sales/invoices/new" class="fab" aria-label="Create new invoice">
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

	.summary-row {
		display: flex;
		gap: var(--space-sm);
		margin-bottom: var(--space-md);
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		padding-bottom: var(--space-xs);
	}

	.summary-card {
		flex: 1;
		min-width: 100px;
		padding: var(--space-md);
		background: white;
		border-radius: var(--radius-lg);
		border: 1px solid var(--gray-200);
		text-align: center;
	}

	.summary-card.highlight {
		background: var(--primary-50);
		border-color: var(--primary-200);
	}

	.summary-label {
		display: block;
		font-size: var(--font-size-xs);
		color: var(--gray-500);
		margin-bottom: 2px;
	}

	.summary-value {
		font-size: var(--font-size-base);
		font-weight: 700;
		color: var(--gray-900);
		font-variant-numeric: tabular-nums;
	}

	.tabs {
		display: flex;
		background: var(--gray-100);
		border-radius: var(--radius-lg);
		padding: 4px;
		margin-bottom: var(--space-md);
	}

	.tab {
		flex: 1;
		padding: var(--space-sm) var(--space-md);
		background: transparent;
		border: none;
		border-radius: var(--radius-md);
		font-size: var(--font-size-sm);
		font-weight: 500;
		color: var(--gray-600);
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.tab.active {
		background: white;
		color: var(--gray-900);
		box-shadow: var(--shadow-sm);
	}

	.filter-bar {
		display: flex;
		gap: var(--space-sm);
		margin-bottom: var(--space-md);
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		padding-bottom: var(--space-xs);
	}

	.filter-btn {
		padding: var(--space-xs) var(--space-md);
		background: white;
		border: 1px solid var(--gray-300);
		border-radius: var(--radius-full);
		font-size: var(--font-size-sm);
		color: var(--gray-600);
		cursor: pointer;
		white-space: nowrap;
		transition: all 0.15s ease;
	}

	.filter-btn.active {
		background: var(--primary-600);
		border-color: var(--primary-600);
		color: white;
	}

	.list-section {
		margin-bottom: var(--space-lg);
	}

	.amount {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--gray-900);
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
		transition: transform 0.15s ease, box-shadow 0.15s ease;
	}

	.fab:hover {
		transform: scale(1.05);
		box-shadow: var(--shadow-xl);
	}

	.fab:active {
		transform: scale(0.95);
	}
</style>
