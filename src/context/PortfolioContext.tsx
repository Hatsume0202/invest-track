import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { PortfolioState, PortfolioAction } from '../types';
import { loadState, saveState } from '../utils/storage';
import {
  calculateTotalValue,
  calculateTotalCost,
  calculateTotalProfit,
  calculateTotalProfitPercent,
} from '../utils/calculations';

function portfolioReducer(
  state: PortfolioState,
  action: PortfolioAction,
): PortfolioState {
  switch (action.type) {
    case 'ADD_HOLDING':
      return { ...state, holdings: [...state.holdings, action.payload] };
    case 'UPDATE_HOLDING':
      return {
        ...state,
        holdings: state.holdings.map((h) =>
          h.id === action.payload.id ? action.payload : h,
        ),
      };
    case 'DELETE_HOLDING':
      return {
        ...state,
        holdings: state.holdings.filter((h) => h.id !== action.payload),
      };
    case 'IMPORT_DATA':
      return action.payload;
    default:
      return state;
  }
}

interface PortfolioContextValue {
  state: PortfolioState;
  dispatch: React.Dispatch<PortfolioAction>;
  totalValue: number;
  totalCost: number;
  totalProfit: number;
  totalProfitPercent: number;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(
  undefined,
);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    portfolioReducer,
    null,
    () => loadState(),
  );
  const [totalValue, setTotalValue] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [totalProfitPercent, setTotalProfitPercent] = useState(0);

  // Recalculate portfolio metrics when holdings change
  useEffect(() => {
    setTotalValue(calculateTotalValue(state.holdings));
    setTotalCost(calculateTotalCost(state.holdings));
    setTotalProfit(calculateTotalProfit(state.holdings));
    setTotalProfitPercent(calculateTotalProfitPercent(state.holdings));
  }, [state.holdings]);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  return (
    <PortfolioContext.Provider
      value={{
        state,
        dispatch,
        totalValue,
        totalCost,
        totalProfit,
        totalProfitPercent,
      }}
    >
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

// ---------------------------------------------------------------------------
// Toast hook (simple notification system)
// ---------------------------------------------------------------------------

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback(
    (message: string, type: Toast['type'] = 'info') => {
      const id = Date.now().toString() + Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    [],
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
}
