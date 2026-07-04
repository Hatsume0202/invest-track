# invest-track Implementation Plan

## Architecture: Plan A — Single Page + Tab Switching

A single-page investment tracking application with tab-based navigation. All content lives on one page; tabs switch the visible panel. No client-side routing needed.

## Tech Stack

- **Build Tool:** Vite 5
- **Framework:** React 18 + TypeScript
- **Styling:** Tailwind CSS 3
- **Charts:** Recharts
- **State:** React Context + useReducer
- **Persistence:** localStorage
- **Testing:** Vitest + React Testing Library

## Directory Structure

```
invest-track/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── README.md
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css                    # Tailwind imports + global styles
│   ├── types/
│   │   └── index.ts                 # All TypeScript interfaces
│   ├── context/
│   │   └── PortfolioContext.tsx      # Global state (holdings, transactions)
│   ├── components/
│   │   ├── Layout.tsx               # Main layout shell (header + content area)
│   │   ├── TabBar.tsx               # Tab navigation component
│   │   ├── Dashboard/
│   │   │   ├── index.tsx            # Dashboard tab (summary cards + recent)
│   │   │   └── SummaryCard.tsx      # Reusable stat card
│   │   ├── Portfolio/
│   │   │   ├── index.tsx            # Holdings tab
│   │   │   ├── HoldingsTable.tsx    # Holdings data table
│   │   │   └── AddHoldingForm.tsx   # Add holding modal/form
│   │   ├── Transactions/
│   │   │   ├── index.tsx            # Transactions tab
│   │   │   ├── TransactionList.tsx  # Transaction history list
│   │   │   └── AddTransactionForm.tsx # Add transaction form
│   │   └── Analytics/
│   │       ├── index.tsx            # Analytics tab
│   │       ├── PerformanceChart.tsx # Portfolio performance line chart
│   │       └── AllocationChart.tsx  # Asset allocation pie/donut chart
│   └── utils/
│       ├── calculations.ts          # P&L, allocation %, performance math
│       └── storage.ts               # localStorage load/save helpers
```

## Data Models

```typescript
interface Holding {
  id: string;
  symbol: string;
  name: string;
  shares: number;
  avgCost: number;         // average cost per share
  currentPrice: number;    // latest price (manual entry or simulated)
}

interface Transaction {
  id: string;
  date: string;            // ISO date string
  type: 'buy' | 'sell';
  symbol: string;
  shares: number;
  price: number;
  notes?: string;
}

interface PortfolioState {
  holdings: Holding[];
  transactions: Transaction[];
}

interface PortfolioContextValue {
  state: PortfolioState;
  dispatch: React.Dispatch<PortfolioAction>;
}
```

## Global Constraints

- Tabs: Dashboard | Portfolio | Transactions | Analytics (in this order)
- Tab switching uses React state (no router), animated fade transition
- All data persisted to localStorage on every state change
- Responsive layout (mobile-first, 2-col grid on desktop for dashboard)
- Currency values formatted as $X,XXX.XX
- Percentages formatted with 1 decimal and sign: +12.3%, -5.1%
- Dates formatted as "Jan 15, 2024"
- No external API calls — all data is user-entered and locally stored
- Empty state illustrations/components for tabs with no data
- Color scheme: professional dark green / white / gray, financial app style

## Tasks

### Task 1: Project Scaffolding & Configuration
Initialize the Vite + React + TypeScript project. Install all dependencies. Configure Tailwind CSS, TypeScript, PostCSS. Create the base `index.html`, `src/main.tsx`, and `src/index.css` with Tailwind directives. Set up `vite.config.ts`. No business logic yet.

### Task 2: Core Layout & Tab Navigation
Implement `Layout.tsx`, `TabBar.tsx`, and `App.tsx` with state-based tab switching. Four tabs (Dashboard, Portfolio, Transactions, Analytics). Active tab highlighting. Animated content transition. Responsive layout shell.

### Task 3: Data Layer — Types, Context, Storage
Create TypeScript interfaces in `src/types/index.ts`. Implement `PortfolioContext` with `useReducer` (actions: ADD_HOLDING, REMOVE_HOLDING, UPDATE_PRICE, ADD_TRANSACTION, DELETE_TRANSACTION, IMPORT_DATA). Implement localStorage persistence in `src/utils/storage.ts`. Wire context into `App.tsx`.

### Task 4: Calculations Utility
Implement `src/utils/calculations.ts` with pure functions: `calculateTotalValue`, `calculateGainLoss`, `calculateAllocationPercent`, `calculateDayChange`, `formatCurrency`, `formatPercent`, `formatDate`. Each function is unit-testable.

### Task 5: Dashboard Tab
Implement Dashboard tab with summary cards (total portfolio value, total gain/loss, number of holdings, day change). Recent transactions widget (last 5). Responsive 2-col grid layout on desktop, single column on mobile. Empty state when no holdings exist.

### Task 6: Portfolio/Holdings Tab
Implement holdings table with sortable columns (symbol, name, shares, avg cost, current price, market value, gain/loss %, gain/loss $). Add holding form (modal/drawer). Edit price inline. Remove holding with confirmation. Empty state.

### Task 7: Transactions Tab
Implement transaction list sorted by date (newest first). Add transaction form (type: buy/sell, symbol, shares, price, date, notes). Delete transaction. Each transaction updates holdings calculations. Empty state.

### Task 8: Analytics Tab
Implement portfolio performance over time (line chart using Recharts). Asset allocation donut chart (by symbol). Key metrics cards. Responsive layout.

### Task 9: README.md
Document project overview, setup instructions, architecture decisions, available scripts, and usage guide.

## Execution Order

Tasks 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9

Tasks 1-4 are foundation / no visual output; tasks 5-8 are tab implementations that depend on the foundation. Task 9 (README) is independent and can be done last.
