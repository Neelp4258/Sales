<script lang="ts">
	import { TopNav, StatCard, Card, ListItem, Badge, Button } from '$lib/components/ui';
	import { user } from '$lib/stores/auth';
	import { formatMoney } from '$lib/types/common';

	// Sample data - in production, this would come from server
	const stats = {
		todaySales: 12500000, // In paise
		monthSales: 458900000,
		receivables: 234500000,
		payables: 156700000,
		lowStock: 12,
		pendingOrders: 8
	};

	const recentInvoices = [
		{ id: '1', number: 'INV-2425-00123', client: 'ABC Traders', amount: 45600000, status: 'paid' },
		{ id: '2', number: 'INV-2425-00122', client: 'XYZ Corp', amount: 78900000, status: 'partial' },
		{ id: '3', number: 'INV-2425-00121', client: 'Quick Mart', amount: 23400000, status: 'unpaid' },
		{ id: '4', number: 'INV-2425-00120', client: 'Super Store', amount: 56700000, status: 'paid' }
	];

	const quickActions = [
		{ label: 'New Sale', href: '/sales/invoices/new', icon: 'cart' },
		{ label: 'Add Stock', href: '/inventory/receive', icon: 'box' },
		{ label: 'Receive Payment', href: '/payments/receive', icon: 'money' },
		{ label: 'New Client', href: '/parties/clients/new', icon: 'user' }
	];

	function getStatusVariant(status: string): 'success' | 'warning' | 'danger' {
		switch (status) {
			case 'paid': return 'success';
			case 'partial': return 'warning';
			default: return 'danger';
		}
	}
</script>

<svelte:head>
	<title>Dashboard | ERP</title>
</svelte:head>

<TopNav title="Dashboard" showBack={false} />

<main class="page-content">
	<!-- Welcome Section -->
	<section class="welcome-section">
		<h2>Welcome back, {$user?.displayName?.split(' ')[0] || 'User'}</h2>
		<p class="text-gray-500 text-sm">Here's what's happening today</p>
	</section>

	<!-- Quick Stats Grid -->
	<section class="stats-grid">
		<StatCard
			label="Today's Sales"
			value={formatMoney(stats.todaySales)}
			change={12}
			changeLabel="vs yesterday"
			href="/sales"
		/>
		<StatCard
			label="This Month"
			value={formatMoney(stats.monthSales)}
			change={8}
			changeLabel="vs last month"
			href="/reports/sales"
		/>
		<StatCard
			label="Receivables"
			value={formatMoney(stats.receivables)}
			href="/reports/receivables"
		/>
		<StatCard
			label="Payables"
			value={formatMoney(stats.payables)}
			href="/reports/payables"
		/>
	</section>

	<!-- Quick Actions -->
	<section class="quick-actions">
		<h3>Quick Actions</h3>
		<div class="action-buttons">
			{#each quickActions as action}
				<a href={action.href} class="action-btn">
					{#if action.icon === 'cart'}
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
							<path d="M2.25 2.25a.75.75 0 000 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3.752 3.752 0 00-2.806 3.63c0 .414.336.75.75.75h15.75a.75.75 0 000-1.5H5.378A2.25 2.25 0 017.5 15h11.218a.75.75 0 00.674-.421 60.358 60.358 0 002.96-7.228.75.75 0 00-.525-.965A60.864 60.864 0 005.68 4.509l-.232-.867A1.875 1.875 0 003.636 2.25H2.25z" />
						</svg>
					{:else if action.icon === 'box'}
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
							<path d="M3.375 3C2.339 3 1.5 3.84 1.5 4.875v.75c0 1.036.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875v-.75C22.5 3.839 21.66 3 20.625 3H3.375z" />
							<path fill-rule="evenodd" d="M3.087 9l.54 9.176A3 3 0 006.62 21h10.757a3 3 0 002.995-2.824L20.913 9H3.087zm6.163 3.75A.75.75 0 0110 12h4a.75.75 0 010 1.5h-4a.75.75 0 01-.75-.75z" clip-rule="evenodd" />
						</svg>
					{:else if action.icon === 'money'}
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
							<path d="M12 7.5a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
							<path fill-rule="evenodd" d="M1.5 4.875C1.5 3.839 2.34 3 3.375 3h17.25c1.035 0 1.875.84 1.875 1.875v9.75c0 1.036-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 14.625v-9.75zM8.25 9.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM18.75 9a.75.75 0 00-.75.75v.008c0 .414.336.75.75.75h.008a.75.75 0 00.75-.75V9.75a.75.75 0 00-.75-.75h-.008zM4.5 9.75A.75.75 0 015.25 9h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75H5.25a.75.75 0 01-.75-.75V9.75z" clip-rule="evenodd" />
							<path d="M2.25 18a.75.75 0 000 1.5c5.4 0 10.63.722 15.6 2.075 1.19.324 2.4-.558 2.4-1.82V18.75a.75.75 0 00-.75-.75H2.25z" />
						</svg>
					{:else}
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
							<path fill-rule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clip-rule="evenodd" />
						</svg>
					{/if}
					<span>{action.label}</span>
				</a>
			{/each}
		</div>
	</section>

	<!-- Alerts Section -->
	<section class="alerts-section">
		<Card>
			<div class="alert-row" class:warning={stats.lowStock > 0}>
				<div class="alert-icon warning">
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
						<path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
					</svg>
				</div>
				<div class="alert-content">
					<span class="alert-title">{stats.lowStock} items low on stock</span>
					<span class="alert-subtitle">Reorder soon to avoid stockouts</span>
				</div>
				<a href="/inventory?filter=low_stock" class="alert-action">View</a>
			</div>

			<div class="alert-row">
				<div class="alert-icon info">
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
						<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clip-rule="evenodd" />
					</svg>
				</div>
				<div class="alert-content">
					<span class="alert-title">{stats.pendingOrders} orders pending dispatch</span>
					<span class="alert-subtitle">Ready for processing</span>
				</div>
				<a href="/sales/orders?status=pending" class="alert-action">View</a>
			</div>
		</Card>
	</section>

	<!-- Recent Invoices -->
	<section class="recent-section">
		<div class="section-header">
			<h3>Recent Invoices</h3>
			<a href="/sales/invoices" class="view-all">View All</a>
		</div>

		<Card padding="none">
			{#each recentInvoices as invoice}
				<ListItem
					title={invoice.number}
					subtitle={invoice.client}
					href="/sales/invoices/{invoice.id}"
				>
					{#snippet badge()}
						<Badge variant={getStatusVariant(invoice.status)} size="sm">
							{invoice.status}
						</Badge>
					{/snippet}
					{#snippet trailing()}
						<span class="invoice-amount">{formatMoney(invoice.amount)}</span>
					{/snippet}
				</ListItem>
			{/each}
		</Card>
	</section>
</main>

<style>
	.page-content {
		padding: var(--space-md);
		padding-top: calc(var(--nav-height) + var(--space-md));
		padding-bottom: calc(var(--bottom-nav-height) + var(--space-xl));
	}

	.welcome-section {
		margin-bottom: var(--space-lg);
	}

	.welcome-section h2 {
		font-size: var(--font-size-xl);
		margin-bottom: var(--space-xs);
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--space-md);
		margin-bottom: var(--space-lg);
	}

	.quick-actions {
		margin-bottom: var(--space-lg);
	}

	.quick-actions h3 {
		font-size: var(--font-size-base);
		margin-bottom: var(--space-md);
	}

	.action-buttons {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--space-sm);
	}

	.action-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-xs);
		padding: var(--space-md) var(--space-sm);
		background: white;
		border: 1px solid var(--gray-200);
		border-radius: var(--radius-lg);
		text-decoration: none;
		color: var(--gray-700);
		font-size: var(--font-size-xs);
		font-weight: 500;
		text-align: center;
		transition: all 0.15s ease;
	}

	.action-btn:hover {
		border-color: var(--primary-300);
		color: var(--primary-600);
	}

	.action-btn:active {
		background: var(--gray-50);
	}

	.action-btn :global(svg) {
		width: 24px;
		height: 24px;
		color: var(--primary-500);
	}

	.alerts-section {
		margin-bottom: var(--space-lg);
	}

	.alert-row {
		display: flex;
		align-items: center;
		gap: var(--space-md);
		padding: var(--space-md);
		border-bottom: 1px solid var(--gray-100);
	}

	.alert-row:last-child {
		border-bottom: none;
	}

	.alert-icon {
		flex-shrink: 0;
		width: 36px;
		height: 36px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--radius-full);
	}

	.alert-icon.warning {
		background: var(--warning-50);
		color: var(--warning-600);
	}

	.alert-icon.info {
		background: var(--info-50);
		color: var(--info-600);
	}

	.alert-content {
		flex: 1;
		min-width: 0;
	}

	.alert-title {
		display: block;
		font-weight: 500;
		color: var(--gray-900);
		font-size: var(--font-size-sm);
	}

	.alert-subtitle {
		display: block;
		font-size: var(--font-size-xs);
		color: var(--gray-500);
	}

	.alert-action {
		font-size: var(--font-size-sm);
		font-weight: 500;
		color: var(--primary-600);
	}

	.recent-section {
		margin-bottom: var(--space-lg);
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: var(--space-md);
	}

	.section-header h3 {
		font-size: var(--font-size-base);
	}

	.view-all {
		font-size: var(--font-size-sm);
		font-weight: 500;
		color: var(--primary-600);
	}

	.invoice-amount {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--gray-900);
	}

	@media (min-width: 640px) {
		.stats-grid {
			grid-template-columns: repeat(4, 1fr);
		}
	}
</style>
