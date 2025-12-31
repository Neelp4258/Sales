# ERP - Mobile-First Sales & Inventory Management

A production-grade Client Management & Inventory ERP system built with SvelteKit and Firebase Firestore.

## Features

- **Mobile-First UI** - Optimized for touch interactions with bottom navigation
- **Vendor Management** - Full vendor lifecycle with ledger tracking
- **Client Management** - CRM with credit limits and aging reports
- **Inventory Management** - Stock tracking with FIFO logic
- **Purchase Flow** - PO → Invoice → Stock → Ledger (atomic transactions)
- **Sales Flow** - Order → Invoice → Stock → Ledger (atomic transactions)
- **Billing & Accounts** - Credit/debit notes, partial payments
- **Lead Management** - Pipeline with follow-ups
- **Analytics & Reports** - Pre-aggregated summaries, exportable reports
- **Role-Based Access** - Granular permissions system

## Tech Stack

- **Frontend**: SvelteKit 2, Svelte 5
- **Backend**: SvelteKit server routes, Firebase Admin SDK
- **Database**: Firebase Firestore
- **Auth**: Firebase Authentication
- **PDF**: pdfmake
- **Export**: xlsx

## Getting Started

### Prerequisites

- Node.js 18+
- Firebase project with Firestore and Authentication enabled

### Installation

```bash
npm install
```

### Configuration

1. Copy `.env.example` to `.env`
2. Fill in your Firebase configuration values

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## Project Structure

```
src/
├── lib/
│   ├── components/ui/     # Reusable UI components
│   ├── firebase/          # Firebase configuration
│   ├── server/            # Server-side utilities
│   │   ├── transactions/  # Atomic transaction logic
│   │   └── pdf/           # PDF generation
│   ├── stores/            # Svelte stores
│   ├── types/             # TypeScript definitions
│   └── utils/             # Utility functions
├── routes/
│   ├── api/               # API endpoints
│   ├── dashboard/         # Dashboard page
│   ├── sales/             # Sales module
│   ├── inventory/         # Inventory module
│   ├── parties/           # Clients & vendors
│   ├── reports/           # Reports module
│   └── settings/          # Settings module
└── app.css                # Global styles
```

## Firestore Collections

- `users` - User accounts
- `roles` - Permission roles
- `vendors` - Vendor records
- `clients` - Client records
- `products` - Product catalog
- `inventory_movements` - Stock movements (immutable)
- `vendor_ledgers` - Vendor ledger entries (immutable)
- `client_ledgers` - Client ledger entries (immutable)
- `purchase_orders` - Purchase orders
- `purchase_invoices` - Purchase invoices
- `sales_orders` - Sales orders
- `sales_invoices` - Sales invoices
- `payments` - Payment records
- `credit_notes` / `debit_notes` - Adjustment notes
- `leads` - Lead pipeline
- `daily_summaries` / `monthly_summaries` - Pre-aggregated analytics

## Key Design Principles

1. **No deeply nested subcollections** - Maximum 1 level
2. **No client-side financial calculations** - All done server-side
3. **Immutable ledger entries** - Append-only for audit trail
4. **All money movement logged** - Complete transaction history
5. **Referential IDs stored explicitly** - Easy querying
6. **Soft deletes only** - Never lose data

## License

MIT
