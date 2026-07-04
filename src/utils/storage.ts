import type { PortfolioState } from '../types';

const STORAGE_KEY = 'invest-track-state';

export function loadState(): PortfolioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { holdings: [] };
    }
    const parsed = JSON.parse(raw) as PortfolioState;
    if (!Array.isArray(parsed.holdings)) {
      return { holdings: [] };
    }
    return parsed;
  } catch {
    return { holdings: [] };
  }
}

export function saveState(state: PortfolioState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage full or unavailable; silently ignore
  }
}
