import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatPercent,
  formatDate,
  calculateTotalValue,
  calculateGainLoss,
  calculateAllocationPercent,
  calculateDayChange,
} from './calculations';
import type { Holding } from '../types';

// ---------------------------------------------------------------------------
// Helper to build a minimal Holding for tests
// ---------------------------------------------------------------------------
function makeHolding(
  overrides: Partial<Holding> & { symbol: string },
): Holding {
  return {
    id: '',
    name: '',
    shares: 0,
    avgCost: 0,
    currentPrice: 0,
    ...overrides,
  };
}

// ===========================================================================
// formatCurrency
// ===========================================================================
describe('formatCurrency', () => {
  it('formats a positive value', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
  });

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('formats a negative value', () => {
    expect(formatCurrency(-500.25)).toBe('-$500.25');
  });

  it('formats a large number', () => {
    expect(formatCurrency(1_234_567.89)).toBe('$1,234,567.89');
  });

  it('formats a small decimal', () => {
    expect(formatCurrency(0.1)).toBe('$0.10');
  });

  it('formats a value requiring rounding', () => {
    expect(formatCurrency(49.995)).toBe('$50.00');
  });

  it('is a pure function (no side effects)', () => {
    const input = 42.1;
    const a = formatCurrency(input);
    const b = formatCurrency(input);
    expect(a).toBe(b);
  });
});

// ===========================================================================
// formatPercent
// ===========================================================================
describe('formatPercent', () => {
  it('formats a positive decimal', () => {
    expect(formatPercent(0.123)).toBe('+12.3%');
  });

  it('formats a negative decimal', () => {
    expect(formatPercent(-0.051)).toBe('-5.1%');
  });

  it('formats zero', () => {
    expect(formatPercent(0)).toBe('0.0%');
  });

  it('formats one (100%)', () => {
    expect(formatPercent(1)).toBe('+100.0%');
  });

  it('formats negative one (-100%)', () => {
    expect(formatPercent(-1)).toBe('-100.0%');
  });

  it('formats a large decimal', () => {
    expect(formatPercent(3.5)).toBe('+350.0%');
  });

  it('rounds to one decimal place', () => {
    expect(formatPercent(0.1234)).toBe('+12.3%');
    expect(formatPercent(0.125)).toBe('+12.5%');
  });

  it('is a pure function (no side effects)', () => {
    const input = 0.07;
    const a = formatPercent(input);
    const b = formatPercent(input);
    expect(a).toBe(b);
  });
});

// ===========================================================================
// formatDate
// ===========================================================================
describe('formatDate', () => {
  it('formats a January date', () => {
    expect(formatDate('2024-01-15')).toBe('Jan 15, 2024');
  });

  it('formats a December date', () => {
    expect(formatDate('2023-12-01')).toBe('Dec 1, 2023');
  });

  it('formats a mid-year date', () => {
    expect(formatDate('2024-06-05')).toBe('Jun 5, 2024');
  });

  it('formats the first day of a month', () => {
    expect(formatDate('2024-03-01')).toBe('Mar 1, 2024');
  });

  it('formats a date at the end of the year', () => {
    expect(formatDate('2024-12-31')).toBe('Dec 31, 2024');
  });

  it('is a pure function (no side effects)', () => {
    const input = '2024-07-04';
    const a = formatDate(input);
    const b = formatDate(input);
    expect(a).toBe(b);
  });
});

// ===========================================================================
// calculateTotalValue
// ===========================================================================
describe('calculateTotalValue', () => {
  it('returns 0 for an empty array', () => {
    expect(calculateTotalValue([])).toBe(0);
  });

  it('calculates value for a single holding', () => {
    const holdings = [makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 150 })];
    expect(calculateTotalValue(holdings)).toBe(1500);
  });

  it('calculates value for multiple holdings', () => {
    const holdings = [
      makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 150 }),
      makeHolding({ symbol: 'GOOGL', shares: 5, currentPrice: 200 }),
    ];
    expect(calculateTotalValue(holdings)).toBe(2500);
  });

  it('handles fractional shares', () => {
    const holdings = [makeHolding({ symbol: 'BTC', shares: 0.5, currentPrice: 60000 })];
    expect(calculateTotalValue(holdings)).toBe(30000);
  });

  it('does not mutate the input array', () => {
    const holdings: Holding[] = [
      makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 150 }),
    ];
    const copy = [...holdings];
    calculateTotalValue(holdings);
    expect(holdings).toEqual(copy);
  });
});

// ===========================================================================
// calculateGainLoss
// ===========================================================================
describe('calculateGainLoss', () => {
  it('calculates a gain', () => {
    const holding = makeHolding({
      symbol: 'AAPL',
      shares: 10,
      avgCost: 100,
      currentPrice: 150,
    });
    expect(calculateGainLoss(holding)).toEqual({ amount: 500, percent: 0.5 });
  });

  it('calculates a loss', () => {
    const holding = makeHolding({
      symbol: 'TSLA',
      shares: 5,
      avgCost: 200,
      currentPrice: 150,
    });
    expect(calculateGainLoss(holding)).toEqual({ amount: -250, percent: -0.25 });
  });

  it('returns zero for break-even', () => {
    const holding = makeHolding({
      symbol: 'MSFT',
      shares: 100,
      avgCost: 50,
      currentPrice: 50,
    });
    expect(calculateGainLoss(holding)).toEqual({ amount: 0, percent: 0 });
  });

  it('handles large positions', () => {
    const holding = makeHolding({
      symbol: 'BRK.A',
      shares: 1000,
      avgCost: 300_000,
      currentPrice: 350_000,
    });
    expect(calculateGainLoss(holding)).toEqual({
      amount: 50_000_000,
      percent: 50_000_000 / (1000 * 300_000),
    });
  });

  it('handles avgCost of zero without division by zero', () => {
    const holding = makeHolding({
      symbol: 'FREE',
      shares: 100,
      avgCost: 0,
      currentPrice: 10,
    });
    const result = calculateGainLoss(holding);
    expect(result.amount).toBe(1000);
    // When avgCost is 0, percent should be 0 (avoid Infinity)
    expect(result.percent).toBe(0);
  });

  it('does not mutate the input holding', () => {
    const holding = makeHolding({
      symbol: 'AAPL',
      shares: 10,
      avgCost: 100,
      currentPrice: 150,
    });
    const copy = { ...holding };
    calculateGainLoss(holding);
    expect(holding).toEqual(copy);
  });
});

// ===========================================================================
// calculateAllocationPercent
// ===========================================================================
describe('calculateAllocationPercent', () => {
  it('calculates allocation for a holding that is part of the portfolio', () => {
    const holdings = [
      makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 100 }),
      makeHolding({ symbol: 'GOOGL', shares: 20, currentPrice: 50 }),
    ];
    expect(calculateAllocationPercent(holdings, 'AAPL')).toBe(50);
  });

  it('calculates 100% for a single holding', () => {
    const holdings = [makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 100 })];
    expect(calculateAllocationPercent(holdings, 'AAPL')).toBe(100);
  });

  it('returns 0 when total portfolio value is zero', () => {
    const holdings = [
      makeHolding({ symbol: 'AAPL', shares: 0, currentPrice: 0 }),
      makeHolding({ symbol: 'GOOGL', shares: 0, currentPrice: 0 }),
    ];
    expect(calculateAllocationPercent(holdings, 'AAPL')).toBe(0);
  });

  it('returns 0 when the symbol is not found', () => {
    const holdings = [makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 100 })];
    expect(calculateAllocationPercent(holdings, 'MISSING')).toBe(0);
  });

  it('returns 0 when the holding value is 0 but total is non-zero', () => {
    const holdings = [
      makeHolding({ symbol: 'AAPL', shares: 0, currentPrice: 100 }),
      makeHolding({ symbol: 'GOOGL', shares: 10, currentPrice: 100 }),
    ];
    expect(calculateAllocationPercent(holdings, 'AAPL')).toBe(0);
  });

  it('matches expected precision for complex allocations', () => {
    const holdings = [
      makeHolding({ symbol: 'A', shares: 30, currentPrice: 10 }),
      makeHolding({ symbol: 'B', shares: 20, currentPrice: 10 }),
      makeHolding({ symbol: 'C', shares: 50, currentPrice: 10 }),
    ];
    expect(calculateAllocationPercent(holdings, 'A')).toBe(30);
    expect(calculateAllocationPercent(holdings, 'B')).toBe(20);
    expect(calculateAllocationPercent(holdings, 'C')).toBe(50);
  });

  it('does not mutate the input array', () => {
    const holdings: Holding[] = [
      makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 100 }),
    ];
    const copy = [...holdings];
    calculateAllocationPercent(holdings, 'AAPL');
    expect(holdings).toEqual(copy);
  });
});

// ===========================================================================
// calculateDayChange
// ===========================================================================
describe('calculateDayChange', () => {
  it('returns zero amount and percent (placeholder)', () => {
    const holdings = [
      makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 150 }),
    ];
    expect(calculateDayChange(holdings)).toEqual({ amount: 0, percent: 0 });
  });

  it('returns zero for an empty portfolio', () => {
    expect(calculateDayChange([])).toEqual({ amount: 0, percent: 0 });
  });

  it('does not mutate the input array', () => {
    const holdings: Holding[] = [
      makeHolding({ symbol: 'AAPL', shares: 10, currentPrice: 150 }),
    ];
    const copy = [...holdings];
    calculateDayChange(holdings);
    expect(holdings).toEqual(copy);
  });
});
