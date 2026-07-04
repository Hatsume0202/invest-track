export type AssetType = 'stock' | 'fund';

export interface DailyPrice {
  date: string;
  price: number;
}

export interface Holding {
  id: string;
  code: string;
  name: string;
  type: AssetType;
  buyPrice: number;
  quantity: number;
  buyDate: string;
  currentPrice: number;
  dailyPrices: DailyPrice[];
}

export interface MockAsset {
  code: string;
  name: string;
  type: AssetType;
  basePrice: number;
}

export interface PortfolioState {
  holdings: Holding[];
}

export type PortfolioAction =
  | { type: 'ADD_HOLDING'; payload: Holding }
  | { type: 'UPDATE_HOLDING'; payload: Holding }
  | { type: 'DELETE_HOLDING'; payload: string }
  | { type: 'IMPORT_DATA'; payload: PortfolioState };
