<script lang="ts">
	import { TopNav, Card, ListItem, Badge, Button, Input } from '$lib/components/ui';
	import { formatMoney } from '$lib/types/common';

	let searchQuery = $state('');
	let activeFilter = $state('all');

	const filters = [
		{ value: 'all', label: 'All' },
		{ value: 'low_stock', label: 'Low Stock' },
		{ value: 'out_of_stock', label: 'Out of Stock' }
	];

	// Sample data
	const products = [
		{ id: '1', sku: 'PRD00123', name: 'Premium Widget A', category: 'Electronics', qty: 150, minQty: 50, price: 250000, status: 'ok' },
		{ id: '2', sku: 'PRD00124', name: 'Standard Widget B', category: 'Electronics', qty: 25, minQty: 50, price: 180000, status: 'low' },
		{ id: '3', sku: 'PRD00125', name: 'Basic Component C', category: 'Parts', qty: 0, minQty: 100, price: 50000, status: 'out' },
		{ id: '4', sku: 'PRD00126', name: 'Assembly Kit D', category: 'Kits', qty: 75, minQty: 30, price: 450000, status: 'ok' },
		{ id: '5', sku: 'PRD00127', name: 'Connector Pack E', category: 'Parts', qty: 12, minQty: 50, price: 25000, status: 'low' }
	];

	function getStockStatus(status: string): { variant: 'success' | 'warning' | 'danger'; label: string } {
		switch (status) {
			case 'ok': return { variant: 'success', label: 'In Stock' };
			case 'low': return { variant: 'warning', label: 'Low Stock' };
			case 'out': return { variant: 'danger', label: 'Out of Stock' };
			default: return { variant: 'success', label: 'In Stock' };
		}
	}

	const filteredProducts = $derived(
		products.filter(p => {
			if (activeFilter === 'low_stock') return p.status === 'low';
			if (activeFilter === 'out_of_stock') return p.status === 'out';
			return true;
		}).filter(p => {
			if (!searchQuery) return true;
			const q = searchQuery.toLowerCase();
			return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
		})
	);

	const stockSummary = $derived({
		total: products.length,
		lowStock: products.filter(p => p.status === 'low').length,
		outOfStock: products.filter(p => p.status === 'out').length,
		totalValue: products.reduce((sum, p) => sum + (p.qty * p.price), 0)
	});
</script>

<svelte:head>
	<title>Inventory | ERP</title>
</svelte:head>

<TopNav title="Inventory" showBack={false} />

<main class="page-content">
	<!-- Summary Cards -->
	<section class="summary-row">
		<div class="summary-card">
			<span class="summary-value">{stockSummary.total}</span>
			<span class="summary-label">Products</span>
		</div>
		<div class="summary-card warning">
			<span class="summary-value">{stockSummary.lowStock}</span>
			<span class="summary-label">Low Stock</span>
		</div>
		<div class="summary-card danger">
			<span class="summary-value">{stockSummary.outOfStock}</span>
			<span class="summary-label">Out of Stock</span>
		</div>
	</section>

	<!-- Search -->
	<div class="search-bar">
		<Input
			type="search"
			placeholder="Search products..."
			bind:value={searchQuery}
			inputmode="search"
		/>
	</div>

	<!-- Filters -->
	<div class="filter-bar">
		{#each filters as filter}
			<button
				class="filter-btn"
				class:active={activeFilter === filter.value}
				onclick={() => activeFilter = filter.value}
			>
				{filter.label}
			</button>
		{/each}
	</div>

	<!-- Product List -->
	<section class="list-section">
		<Card padding="none">
			{#each filteredProducts as product}
				{@const stockStatus = getStockStatus(product.status)}
				<ListItem
					title={product.name}
					subtitle="{product.sku} • {product.category}"
					href="/inventory/products/{product.id}"
				>
					{#snippet badge()}
						<Badge variant={stockStatus.variant} size="sm">
							{stockStatus.label}
						</Badge>
					{/snippet}
					{#snippet trailing()}
						<div class="stock-info">
							<span class="stock-qty">{product.qty} pcs</span>
							<span class="stock-price">{formatMoney(product.price)}</span>
						</div>
					{/snippet}
				</ListItem>
			{/each}

			{#if filteredProducts.length === 0}
				<div class="empty-state">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" width="48" height="48">
						<path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25M12 13.875l2.25-2.25M12 13.875l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
					</svg>
					<p>No products found</p>
				</div>
			{/if}
		</Card>
	</section>

	<!-- FAB -->
	<a href="/inventory/products/new" class="fab" aria-label="Add new product">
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
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-sm);
		margin-bottom: var(--space-md);
	}

	.summary-card {
		padding: var(--space-md);
		background: white;
		border-radius: var(--radius-lg);
		border: 1px solid var(--gray-200);
		text-align: center;
	}

	.summary-card.warning {
		background: var(--warning-50);
		border-color: var(--warning-200);
	}

	.summary-card.danger {
		background: var(--danger-50);
		border-color: var(--danger-200);
	}

	.summary-value {
		display: block;
		font-size: var(--font-size-xl);
		font-weight: 700;
		color: var(--gray-900);
	}

	.summary-card.warning .summary-value {
		color: var(--warning-700);
	}

	.summary-card.danger .summary-value {
		color: var(--danger-700);
	}

	.summary-label {
		font-size: var(--font-size-xs);
		color: var(--gray-500);
	}

	.search-bar {
		margin-bottom: var(--space-md);
	}

	.search-bar :global(.form-group) {
		margin-bottom: 0;
	}

	.filter-bar {
		display: flex;
		gap: var(--space-sm);
		margin-bottom: var(--space-md);
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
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

	.stock-info {
		text-align: right;
	}

	.stock-qty {
		display: block;
		font-weight: 600;
		color: var(--gray-900);
	}

	.stock-price {
		display: block;
		font-size: var(--font-size-xs);
		color: var(--gray-500);
	}

	.empty-state {
		padding: var(--space-2xl);
		text-align: center;
		color: var(--gray-400);
	}

	.empty-state p {
		margin-top: var(--space-md);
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
