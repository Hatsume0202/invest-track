import type { DailyPrice } from '../types';

/**
 * Generate a simulated current price based on the base price.
 * Returns basePrice × (1 + random(-0.15, +0.20))
 */
export function simulateCurrentPrice(basePrice: number): number {
  const change = (Math.random() * 0.35) - 0.15; // -15% ~ +20%
  return Math.round(basePrice * (1 + change) * 100) / 100;
}

/**
 * Generate daily price series from buyDate to today.
 * The last price = currentPrice (convergent), each day has small random walk.
 */
export function generateDailyPrices(
  buyDate: string,
  buyPrice: number,
  currentPrice: number,
  targetDays = 500,
): DailyPrice[] {
  const start = new Date(buyDate + 'T00:00:00');
  const end = new Date();
  end.setHours(0, 0, 0, 0);

  // Cap days to prevent overly long series
  const totalDays = Math.min(
    Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)),
    targetDays,
  );

  if (totalDays <= 1) {
    return [{ date: formatDate(start), price: currentPrice }];
  }

  const prices: DailyPrice[] = [];
  const priceDiff = currentPrice - buyPrice;

  for (let i = 0; i < totalDays; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    if (date > end) break;

    // Skip weekends (simplified: Saturday and Sunday)
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    // Progress from 0 to 1
    const progress = i / (totalDays - 1);

    // Base trend: linear interpolation from buyPrice to currentPrice
    const trendPrice = buyPrice + priceDiff * progress;

    // Daily noise: -3% ~ +3% of basePrice range, decreasing toward end
    const noiseRange = (1 - progress * 0.5) * 0.03 * buyPrice;
    const noise = (Math.random() - 0.5) * 2 * noiseRange;

    const price = Math.round((trendPrice + noise) * 100) / 100;

    prices.push({
      date: formatDate(date),
      price: Math.max(price, 0.01), // Never zero or negative
    });
  }

  // Ensure the last price is exactly currentPrice
  if (prices.length > 0) {
    prices[prices.length - 1].price = currentPrice;
  }

  return prices;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
