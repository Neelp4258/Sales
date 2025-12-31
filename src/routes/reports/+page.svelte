<script lang="ts">
	import { TopNav, Card, ListItem } from '$lib/components/ui';

	const reportCategories = [
		{
			title: 'Sales Reports',
			reports: [
				{ id: 'sales-register', name: 'Sales Register', icon: 'document', href: '/reports/sales-register' },
				{ id: 'sales-summary', name: 'Sales Summary', icon: 'chart', href: '/reports/sales-summary' },
				{ id: 'item-wise-sales', name: 'Item-wise Sales', icon: 'list', href: '/reports/item-wise-sales' },
				{ id: 'client-wise-sales', name: 'Client-wise Sales', icon: 'users', href: '/reports/client-wise-sales' }
			]
		},
		{
			title: 'Purchase Reports',
			reports: [
				{ id: 'purchase-register', name: 'Purchase Register', icon: 'document', href: '/reports/purchase-register' },
				{ id: 'purchase-summary', name: 'Purchase Summary', icon: 'chart', href: '/reports/purchase-summary' },
				{ id: 'vendor-wise-purchase', name: 'Vendor-wise Purchase', icon: 'users', href: '/reports/vendor-wise-purchase' }
			]
		},
		{
			title: 'Inventory Reports',
			reports: [
				{ id: 'stock-summary', name: 'Stock Summary', icon: 'box', href: '/reports/stock-summary' },
				{ id: 'stock-ledger', name: 'Stock Ledger', icon: 'document', href: '/reports/stock-ledger' },
				{ id: 'low-stock', name: 'Low Stock Report', icon: 'alert', href: '/reports/low-stock' },
				{ id: 'inventory-aging', name: 'Inventory Aging', icon: 'clock', href: '/reports/inventory-aging' }
			]
		},
		{
			title: 'Outstanding Reports',
			reports: [
				{ id: 'receivables', name: 'Receivables Aging', icon: 'money-in', href: '/reports/receivables' },
				{ id: 'payables', name: 'Payables Aging', icon: 'money-out', href: '/reports/payables' },
				{ id: 'outstanding-clients', name: 'Outstanding by Client', icon: 'users', href: '/reports/outstanding-clients' }
			]
		},
		{
			title: 'Financial Reports',
			reports: [
				{ id: 'profit-loss', name: 'Profit & Loss', icon: 'chart', href: '/reports/profit-loss' },
				{ id: 'gst-summary', name: 'GST Summary', icon: 'document', href: '/reports/gst-summary' },
				{ id: 'ledger-statements', name: 'Ledger Statements', icon: 'ledger', href: '/reports/ledger-statements' }
			]
		}
	];

	function getIcon(icon: string): string {
		const icons: Record<string, string> = {
			document: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a1.875 1.875 0 01-1.875-1.875V5.25A3.75 3.75 0 009 1.5H5.625zM7.5 15a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5A.75.75 0 017.5 15zm.75 2.25a.75.75 0 000 1.5H12a.75.75 0 000-1.5H8.25z" clip-rule="evenodd" /><path d="M12.971 1.816A5.23 5.23 0 0114.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 013.434 1.279 9.768 9.768 0 00-6.963-6.963z" /></svg>`,
			chart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75zM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 01-1.875-1.875V8.625zM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 013 19.875v-6.75z" /></svg>`,
			list: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M2.625 6.75a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0zm4.875 0A.75.75 0 018.25 6h12a.75.75 0 010 1.5h-12a.75.75 0 01-.75-.75zM2.625 12a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0zM7.5 12a.75.75 0 01.75-.75h12a.75.75 0 010 1.5h-12A.75.75 0 017.5 12zm-4.875 5.25a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0zm4.875 0a.75.75 0 01.75-.75h12a.75.75 0 010 1.5h-12a.75.75 0 01-.75-.75z" clip-rule="evenodd" /></svg>`,
			users: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M8.25 6.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM15.75 9.75a3 3 0 116 0 3 3 0 01-6 0zM2.25 9.75a3 3 0 116 0 3 3 0 01-6 0zM6.31 15.117A6.745 6.745 0 0112 12a6.745 6.745 0 016.709 7.498.75.75 0 01-.372.568A12.696 12.696 0 0112 21.75c-2.305 0-4.47-.612-6.337-1.684a.75.75 0 01-.372-.568 6.787 6.787 0 011.019-4.38z" clip-rule="evenodd" /></svg>`,
			box: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3.375 3C2.339 3 1.5 3.84 1.5 4.875v.75c0 1.036.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875v-.75C22.5 3.839 21.66 3 20.625 3H3.375z" /><path fill-rule="evenodd" d="M3.087 9l.54 9.176A3 3 0 006.62 21h10.757a3 3 0 002.995-2.824L20.913 9H3.087zm6.163 3.75A.75.75 0 0110 12h4a.75.75 0 010 1.5h-4a.75.75 0 01-.75-.75z" clip-rule="evenodd" /></svg>`,
			alert: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clip-rule="evenodd" /></svg>`,
			clock: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clip-rule="evenodd" /></svg>`,
			'money-in': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 7.5a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" /><path fill-rule="evenodd" d="M1.5 4.875C1.5 3.839 2.34 3 3.375 3h17.25c1.035 0 1.875.84 1.875 1.875v9.75c0 1.036-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 14.625v-9.75zM8.25 9.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM18.75 9a.75.75 0 00-.75.75v.008c0 .414.336.75.75.75h.008a.75.75 0 00.75-.75V9.75a.75.75 0 00-.75-.75h-.008zM4.5 9.75A.75.75 0 015.25 9h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75H5.25a.75.75 0 01-.75-.75V9.75z" clip-rule="evenodd" /></svg>`,
			'money-out': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 7.5a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" /><path fill-rule="evenodd" d="M1.5 4.875C1.5 3.839 2.34 3 3.375 3h17.25c1.035 0 1.875.84 1.875 1.875v9.75c0 1.036-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 14.625v-9.75z" clip-rule="evenodd" /><path d="M2.25 18a.75.75 0 000 1.5c5.4 0 10.63.722 15.6 2.075 1.19.324 2.4-.558 2.4-1.82V18.75a.75.75 0 00-.75-.75H2.25z" /></svg>`,
			ledger: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M5.625 1.5H9a3.75 3.75 0 013.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 013.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 01-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875zM9.75 14.25a.75.75 0 000 1.5H15a.75.75 0 000-1.5H9.75z" /></svg>`
		};
		return icons[icon] || icons.document;
	}
</script>

<svelte:head>
	<title>Reports | ERP</title>
</svelte:head>

<TopNav title="Reports" showBack={false} />

<main class="page-content">
	{#each reportCategories as category}
		<section class="report-section">
			<h2 class="section-title">{category.title}</h2>
			<Card padding="none">
				{#each category.reports as report}
					<ListItem
						title={report.name}
						href={report.href}
					>
						{#snippet leading()}
							<span class="report-icon">
								{@html getIcon(report.icon)}
							</span>
						{/snippet}
					</ListItem>
				{/each}
			</Card>
		</section>
	{/each}
</main>

<style>
	.page-content {
		padding: var(--space-md);
		padding-top: calc(var(--nav-height) + var(--space-md));
		padding-bottom: calc(var(--bottom-nav-height) + var(--space-xl));
	}

	.report-section {
		margin-bottom: var(--space-lg);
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

	.report-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		background: var(--primary-50);
		color: var(--primary-600);
		border-radius: var(--radius-md);
	}

	.report-icon :global(svg) {
		width: 20px;
		height: 20px;
	}
</style>
