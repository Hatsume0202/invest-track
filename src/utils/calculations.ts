import type { Holding } from '../types';

// ---------------------------------------------------------------------------
// Formatting Functions
// ---------------------------------------------------------------------------

export function formatCurrency(value: number): string {
  return (
    '¥' +
    value.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatPercent(value: number): string {
  if (value === 0) return '0.00%';
  const pct = (value * 100).toFixed(2);
  return value > 0 ? `+${pct}%` : `${pct}%`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

// ---------------------------------------------------------------------------
// Per-holding Calculations
// ---------------------------------------------------------------------------

export function calculateMarketValue(holding: Holding): number {
  return holding.currentPrice * holding.quantity;
}

export function calculateCost(holding: Holding): number {
  return holding.buyPrice * holding.quantity;
}

export function calculateProfit(holding: Holding): number {
  return calculateMarketValue(holding) - calculateCost(holding);
}

export function calculateProfitPercent(holding: Holding): number {
  if (holding.buyPrice === 0) return 0;
  return (holding.currentPrice - holding.buyPrice) / holding.buyPrice;
}

// ---------------------------------------------------------------------------
// Portfolio-level Calculations
// ---------------------------------------------------------------------------

export function calculateTotalValue(holdings: Holding[]): number {
  return holdings.reduce((sum, h) => sum + calculateMarketValue(h), 0);
}

export function calculateTotalCost(holdings: Holding[]): number {
  return holdings.reduce((sum, h) => sum + calculateCost(h), 0);
}

export function calculateTotalProfit(holdings: Holding[]): number {
  return holdings.reduce((sum, h) => sum + calculateProfit(h), 0);
}

export function calculateTotalProfitPercent(holdings: Holding[]): number {
  const totalCost = calculateTotalCost(holdings);
  if (totalCost === 0) return 0;
  return calculateTotalProfit(holdings) / totalCost;
}

/**
 * Allocation percentage for a single holding (0-100).
 */
export function calculateAllocationPercent(
  holdings: Holding[],
  holdingId: string,
): number {
  const total = calculateTotalValue(holdings);
  if (total === 0) return 0;
  const holding = holdings.find((h) => h.id === holdingId);
  if (!holding) return 0;
  return (calculateMarketValue(holding) / total) * 100;
}

/**
 * Sort holdings by profit descending, return top performer.
 */
export function findBestPerformer(holdings: Holding[]): Holding | null {
  if (holdings.length === 0) return null;
  return [...holdings].sort(
    (a, b) => calculateProfitPercent(b) - calculateProfitPercent(a),
  )[0];
}

/**
 * Sort holdings by profit ascending, return worst performer.
 */
export function findWorstPerformer(holdings: Holding[]): Holding | null {
  if (holdings.length === 0) return null;
  return [...holdings].sort(
    (a, b) => calculateProfitPercent(a) - calculateProfitPercent(b),
  )[0];
}
