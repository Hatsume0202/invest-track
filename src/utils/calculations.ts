import type { Holding } from '../types';

// ---------------------------------------------------------------------------
// Formatting Functions
// ---------------------------------------------------------------------------

/**
 * Format a number as USD currency.
 * Example: formatCurrency(1234.5) → "$1,234.50"
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a decimal as a signed percentage with one decimal place.
 * The input is a ratio (e.g. 0.123 → "+12.3%").
 * Example: formatPercent(0.123) → "+12.3%", formatPercent(-0.051) → "-5.1%"
 */
export function formatPercent(value: number): string {
  if (value === 0) {
    return '0.0%';
  }
  const pct = (value * 100).toFixed(1);
  return value > 0 ? `+${pct}%` : `${pct}%`;
}

/**
 * Format an ISO date string as a human-readable date.
 * Example: formatDate("2024-01-15") → "Jan 15, 2024"
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

// ---------------------------------------------------------------------------
// Calculation Functions
// ---------------------------------------------------------------------------

/**
 * Calculate the total current value of all holdings (sum of shares × currentPrice).
 */
export function calculateTotalValue(holdings: Holding[]): number {
  return holdings.reduce(
    (sum, h) => sum + h.shares * h.currentPrice,
    0,
  );
}

/**
 * Calculate the gain/loss for a single holding.
 * Returns { amount: (currentPrice - avgCost) × shares, percent: (currentPrice - avgCost) / avgCost }.
 * If avgCost is 0, percent is returned as 0 to avoid division by zero.
 */
export function calculateGainLoss(
  holding: Holding,
): { amount: number; percent: number } {
  const amount = (holding.currentPrice - holding.avgCost) * holding.shares;
  const percent =
    holding.avgCost === 0
      ? 0
      : (holding.currentPrice - holding.avgCost) / holding.avgCost;
  return { amount, percent };
}

/**
 * Calculate what percentage of the total portfolio value a holding represents (0-100).
 * Returns 0 if the total portfolio value is zero or the symbol is not found.
 */
export function calculateAllocationPercent(
  holdings: Holding[],
  symbol: string,
): number {
  const total = calculateTotalValue(holdings);
  if (total === 0) {
    return 0;
  }
  const holding = holdings.find((h) => h.symbol === symbol);
  if (!holding) {
    return 0;
  }
  return ((holding.shares * holding.currentPrice) / total) * 100;
}

/**
 * Calculate the total day change for the portfolio.
 * Currently a placeholder returning zero; extensible for real-time data later.
 */
export function calculateDayChange(
  _holdings: Holding[],
): { amount: number; percent: number } {
  return { amount: 0, percent: 0 };
}
