import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { PortfolioState, PortfolioAction } from '../types';
import { loadState, saveState } from '../utils/storage';

function portfolioReducer(state: PortfolioState, action: PortfolioAction): PortfolioState {
  switch (action.type) {
    case 'ADD_HOLDING':
      return { ...state, holdings: [...state.holdings, action.payload] };
    case 'REMOVE_HOLDING':
      return { ...state, holdings: state.holdings.filter((h) => h.id !== action.payload) };
    case 'UPDATE_PRICE':
      return {
        ...state,
        holdings: state.holdings.map((h) =>
          h.id === action.payload.id ? { ...h, currentPrice: action.payload.currentPrice } : h,
        ),
      };
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [...state.transactions, action.payload] };
    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.payload) };
    case 'IMPORT_DATA':
      return action.payload;
    default:
      return state;
  }
}

interface PortfolioContextValue {
  state: PortfolioState;
  dispatch: React.Dispatch<PortfolioAction>;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(portfolioReducer, null, () => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  return (
    <PortfolioContext.Provider value={{ state, dispatch }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const context = useContext(PortfolioContext);
  if (context === undefined) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
