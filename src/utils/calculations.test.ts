import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatPercent,
  formatDate,
  calculateMarketValue,
  calculateCost,
  calculateProfit,
  calculateProfitPercent,
  calculateTotalValue,
  calculateTotalCost,
  calculateTotalProfit,
  calculateTotalProfitPercent,
  calculateAllocationPercent,
  findBestPerformer,
  findWorstPerformer,
} from './calculations';
import type { Holding } from '../types';

// ---------------------------------------------------------------------------
// Helper to build a minimal Holding for tests
// ---------------------------------------------------------------------------
function makeHolding(overrides: Partial<Holding>): Holding {
  return {
    id: 'test-1',
    code: '000000',
    name: 'Test',
    type: 'stock',
    buyPrice: 0,
    quantity: 0,
    buyDate: '2024-01-01',
    currentPrice: 0,
    dailyPrices: [],
    ...overrides,
  };
}

// ===========================================================================
// formatCurrency
// ===========================================================================
describe('formatCurrency', () => {
  it('formats a positive value', () => {
    expect(formatCurrency(1234.5)).toBe('¥1,234.50');
  });

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('¥0.00');
  });

  it('formats a negative value', () => {
    expect(formatCurrency(-500.25)).toBe('¥-500.25');
  });

  it('formats a large number', () => {
    expect(formatCurrency(1_234_567.89)).toBe('¥1,234,567.89');
  });

  it('formats a small decimal', () => {
    expect(formatCurrency(0.1)).toBe('¥0.10');
  });

  it('is a pure function', () => {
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
    expect(formatPercent(0.123)).toBe('+12.30%');
  });

  it('formats a negative decimal', () => {
    expect(formatPercent(-0.051)).toBe('-5.10%');
  });

  it('formats zero', () => {
    expect(formatPercent(0)).toBe('0.00%');
  });

  it('formats one (100%)', () => {
    expect(formatPercent(1)).toBe('+100.00%');
  });

  it('rounds to two decimal places', () => {
    expect(formatPercent(0.1234)).toBe('+12.34%');
  });

  it('is a pure function', () => {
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
  it('formats a date in Chinese locale format', () => {
    expect(formatDate('2024-01-15')).toBe('2024/01/15');
  });

  it('formats a December date', () => {
    expect(formatDate('2023-12-01')).toBe('2023/12/01');
  });

  it('is a pure function', () => {
    const input = '2024-07-04';
    const a = formatDate(input);
    const b = formatDate(input);
    expect(a).toBe(b);
  });
});

// ===========================================================================
// Per-holding Calculations
// ===========================================================================
describe('calculateMarketValue', () => {
  it('calculates shares × currentPrice', () => {
    const h = makeHolding({ quantity: 10, currentPrice: 150 });
    expect(calculateMarketValue(h)).toBe(1500);
  });
});

describe('calculateCost', () => {
  it('calculates shares × buyPrice', () => {
    const h = makeHolding({ quantity: 10, buyPrice: 100 });
    expect(calculateCost(h)).toBe(1000);
  });
});

describe('calculateProfit', () => {
  it('calculates a gain', () => {
    const h = makeHolding({ quantity: 10, buyPrice: 100, currentPrice: 150 });
    expect(calculateProfit(h)).toBe(500);
  });

  it('calculates a loss', () => {
    const h = makeHolding({ quantity: 5, buyPrice: 200, currentPrice: 150 });
    expect(calculateProfit(h)).toBe(-250);
  });

  it('returns zero for break-even', () => {
    const h = makeHolding({ quantity: 100, buyPrice: 50, currentPrice: 50 });
    expect(calculateProfit(h)).toBe(0);
  });
});

describe('calculateProfitPercent', () => {
  it('calculates gain percentage', () => {
    const h = makeHolding({ buyPrice: 100, currentPrice: 150 });
    expect(calculateProfitPercent(h)).toBe(0.5);
  });

  it('calculates loss percentage', () => {
    const h = makeHolding({ buyPrice: 200, currentPrice: 150 });
    expect(calculateProfitPercent(h)).toBe(-0.25);
  });

  it('handles buyPrice of zero', () => {
    const h = makeHolding({ buyPrice: 0, currentPrice: 10 });
    expect(calculateProfitPercent(h)).toBe(0);
  });
});

// ===========================================================================
// Portfolio-level Calculations
// ===========================================================================
describe('calculateTotalValue', () => {
  it('returns 0 for an empty array', () => {
    expect(calculateTotalValue([])).toBe(0);
  });

  it('sums market values across holdings', () => {
    const holdings = [
      makeHolding({ id: '1', quantity: 10, currentPrice: 150 }),
      makeHolding({ id: '2', quantity: 5, currentPrice: 200 }),
    ];
    expect(calculateTotalValue(holdings)).toBe(2500);
  });
});

describe('calculateTotalCost', () => {
  it('sums costs across holdings', () => {
    const holdings = [
      makeHolding({ id: '1', quantity: 10, buyPrice: 100 }),
      makeHolding({ id: '2', quantity: 5, buyPrice: 200 }),
    ];
    expect(calculateTotalCost(holdings)).toBe(2000);
  });
});

describe('calculateTotalProfit', () => {
  it('sums profits across holdings', () => {
    const holdings = [
      makeHolding({ id: '1', quantity: 10, buyPrice: 100, currentPrice: 150 }),
      makeHolding({ id: '2', quantity: 5, buyPrice: 200, currentPrice: 180 }),
    ];
    // 500 + (-100) = 400
    expect(calculateTotalProfit(holdings)).toBe(400);
  });
});

describe('calculateTotalProfitPercent', () => {
  it('calculates overall return rate', () => {
    const holdings = [
      makeHolding({ id: '1', quantity: 10, buyPrice: 100, currentPrice: 150 }),
      makeHolding({ id: '2', quantity: 5, buyPrice: 200, currentPrice: 180 }),
    ];
    // totalCost = 2000, totalProfit = 400
    expect(calculateTotalProfitPercent(holdings)).toBe(0.2);
  });
});

// ===========================================================================
// calculateAllocationPercent
// ===========================================================================
describe('calculateAllocationPercent', () => {
  it('calculates allocation for a holding in the portfolio', () => {
    const holdings = [
      makeHolding({ id: '1', quantity: 10, currentPrice: 100 }),
      makeHolding({ id: '2', quantity: 20, currentPrice: 50 }),
    ];
    expect(calculateAllocationPercent(holdings, '1')).toBe(50);
  });

  it('returns 0 when holding not found', () => {
    const holdings = [makeHolding({ id: '1', quantity: 10, currentPrice: 100 })];
    expect(calculateAllocationPercent(holdings, 'missing')).toBe(0);
  });
});

// ===========================================================================
// findBestPerformer / findWorstPerformer
// ===========================================================================
describe('findBestPerformer', () => {
  it('returns the holding with highest profit percent', () => {
    const holdings = [
      makeHolding({ id: '1', buyPrice: 100, currentPrice: 200 }),
      makeHolding({ id: '2', buyPrice: 100, currentPrice: 150 }),
    ];
    expect(findBestPerformer(holdings)?.id).toBe('1');
  });

  it('returns null for empty array', () => {
    expect(findBestPerformer([])).toBeNull();
  });
});

describe('findWorstPerformer', () => {
  it('returns the holding with lowest profit percent', () => {
    const holdings = [
      makeHolding({ id: '1', buyPrice: 100, currentPrice: 150 }),
      makeHolding({ id: '2', buyPrice: 100, currentPrice: 50 }),
    ];
    expect(findWorstPerformer(holdings)?.id).toBe('2');
  });

  it('returns null for empty array', () => {
    expect(findWorstPerformer([])).toBeNull();
  });
});
