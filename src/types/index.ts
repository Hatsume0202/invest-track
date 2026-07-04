export interface Holding {
  id: string;
  symbol: string;
  name: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
}

export interface Transaction {
  id: string;
  date: string;
  type: 'buy' | 'sell';
  symbol: string;
  shares: number;
  price: number;
  notes?: string;
}

export interface PortfolioState {
  holdings: Holding[];
  transactions: Transaction[];
}

export type PortfolioAction =
  | { type: 'ADD_HOLDING'; payload: Holding }
  | { type: 'REMOVE_HOLDING'; payload: string }
  | { type: 'UPDATE_PRICE'; payload: { id: string; currentPrice: number } }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'IMPORT_DATA'; payload: PortfolioState };
