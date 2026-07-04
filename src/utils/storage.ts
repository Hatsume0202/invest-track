import type { PortfolioState } from '../types';

const STORAGE_KEY = 'invest-track-state';

export function loadState(): PortfolioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { holdings: [], transactions: [] };
    }
    const parsed = JSON.parse(raw) as PortfolioState;
    // Basic shape validation
    if (!Array.isArray(parsed.holdings) || !Array.isArray(parsed.transactions)) {
      return { holdings: [], transactions: [] };
    }
    return parsed;
  } catch {
    return { holdings: [], transactions: [] };
  }
}

export function saveState(state: PortfolioState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage may be full or unavailable; silently ignore
  }
}
