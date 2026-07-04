import { useState, useMemo } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../Toast';
import HoldingForm from './HoldingForm';
import type { HoldingFormData } from './HoldingForm';
import ConfirmDialog from './ConfirmDialog';
import { getMockAssetByCode } from '../../data/mockAssets';
import { simulateCurrentPrice, generateDailyPrices } from '../../utils/priceSimulator';
import {
  formatCurrency,
  formatPercent,
  calculateProfit,
  calculateProfitPercent,
  calculateMarketValue,
} from '../../utils/calculations';
import type { AssetType, Holding } from '../../types';

type TypeFilter = AssetType | 'all';

const typeFilterOptions: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'stock', label: '股票' },
  { value: 'fund', label: '基金' },
];

const typeBadge: Record<AssetType, { label: string; className: string }> = {
  stock: { label: '股票', className: 'bg-blue-100 text-blue-800' },
  fund: { label: '基金', className: 'bg-purple-100 text-purple-800' },
};

function profitTextColor(profit: number): string {
  if (profit > 0) return 'text-red-500';
  if (profit < 0) return 'text-green-500';
  return 'text-gray-500';
}

function formatProfit(value: number): string {
  if (value > 0) return '+' + formatCurrency(value);
  return formatCurrency(value);
}

export default function Portfolio() {
  const { state, dispatch } = usePortfolio();
  const { toasts, addToast, removeToast } = useToast();

  // ---- filter state ----
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');

  // ---- modal / dialog state ----
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHolding, setEditingHolding] = useState<Holding | undefined>(
    undefined,
  );
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingHolding, setDeletingHolding] = useState<
    Holding | undefined
  >(undefined);

  // ---- filtered + sorted holdings ----
  const filteredHoldings = useMemo(() => {
    let result = state.holdings;

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (h) =>
          h.code.toLowerCase().includes(q) ||
          h.name.toLowerCase().includes(q),
      );
    }

    if (typeFilter !== 'all') {
      result = result.filter((h) => h.type === typeFilter);
    }

    // newest first (last added is at the end -> reverse)
    return [...result].reverse();
  }, [state.holdings, searchQuery, typeFilter]);

  // ---- handlers ----

  const handleOpenAdd = () => {
    setEditingHolding(undefined);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (holding: Holding) => {
    setEditingHolding(holding);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingHolding(undefined);
  };

  const handleFormSubmit = (data: HoldingFormData) => {
    if (editingHolding) {
      // ---- edit mode ----
      const basePrice =
        getMockAssetByCode(data.code)?.basePrice ?? data.buyPrice;
      const currentPrice = simulateCurrentPrice(basePrice);
      const dailyPrices = generateDailyPrices(
        data.buyDate,
        data.buyPrice,
        currentPrice,
      );

      const updated: Holding = {
        ...editingHolding,
        code: data.code,
        name: data.name,
        type: data.type,
        buyPrice: data.buyPrice,
        quantity: data.quantity,
        buyDate: data.buyDate,
        currentPrice,
        dailyPrices,
      };
      dispatch({ type: 'UPDATE_HOLDING', payload: updated });
      addToast('更新成功', 'success');
    } else {
      // ---- add mode ----
      const mockAsset = getMockAssetByCode(data.code);
      const basePrice = mockAsset?.basePrice ?? data.buyPrice;
      const currentPrice = simulateCurrentPrice(basePrice);
      const dailyPrices = generateDailyPrices(
        data.buyDate,
        data.buyPrice,
        currentPrice,
      );

      const newHolding: Holding = {
        id: Date.now().toString(),
        code: data.code,
        name: data.name,
        type: data.type,
        buyPrice: data.buyPrice,
        quantity: data.quantity,
        buyDate: data.buyDate,
        currentPrice,
        dailyPrices,
      };
      dispatch({ type: 'ADD_HOLDING', payload: newHolding });
      addToast('添加成功', 'success');
    }

    handleCloseForm();
  };

  const handleOpenDelete = (holding: Holding) => {
    setDeletingHolding(holding);
    setIsDeleteOpen(true);
  };

  const handleCloseDelete = () => {
    setIsDeleteOpen(false);
    setDeletingHolding(undefined);
  };

  const handleConfirmDelete = () => {
    if (deletingHolding) {
      dispatch({ type: 'DELETE_HOLDING', payload: deletingHolding.id });
      addToast('删除成功', 'success');
    }
    handleCloseDelete();
  };

  // ---- empty state logic ----

  const hasHoldings = state.holdings.length > 0;
  const showEmpty = filteredHoldings.length === 0;

  return (
    <div className="p-6">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* ================================================================ */}
      {/* Filter Bar                                                       */}
      {/* ================================================================ */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex-1 min-w-[200px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索代码或名称..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          {typeFilterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + 添加持仓
        </button>
      </div>

      {/* ================================================================ */}
      {/* Empty State                                                      */}
      {/* ================================================================ */}
      {showEmpty && (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          {/* Briefcase icon */}
          <svg
            className="w-20 h-20 mb-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
          <p className="text-lg">
            {hasHoldings
              ? '没有匹配的持仓，请调整筛选条件'
              : '还没有添加任何持仓，点击上方按钮开始添加'}
          </p>
        </div>
      )}

      {/* ================================================================ */}
      {/* Holdings Table                                                   */}
      {/* ================================================================ */}
      {!showEmpty && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-gray-700">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">
                  代码
                </th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">
                  名称
                </th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">
                  类型
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-500 whitespace-nowrap">
                  买入价
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-500 whitespace-nowrap">
                  数量
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-500 whitespace-nowrap">
                  当前价
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-500 whitespace-nowrap">
                  市值
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-500 whitespace-nowrap">
                  收益
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-500 whitespace-nowrap">
                  收益率
                </th>
                <th className="px-4 py-3 text-center font-medium text-gray-500 whitespace-nowrap">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredHoldings.map((holding) => {
                const profit = calculateProfit(holding);
                const profitPercent = calculateProfitPercent(holding);
                const marketValue = calculateMarketValue(holding);
                const badge = typeBadge[holding.type];

                return (
                  <tr
                    key={holding.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {holding.code}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {holding.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 text-xs rounded-full ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {formatCurrency(holding.buyPrice)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                      {holding.quantity.toLocaleString('zh-CN')}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {formatCurrency(holding.currentPrice)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap font-medium">
                      {formatCurrency(marketValue)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right whitespace-nowrap font-medium ${profitTextColor(profit)}`}
                    >
                      {formatProfit(profit)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right whitespace-nowrap ${profitTextColor(profit)}`}
                    >
                      {formatPercent(profitPercent)}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => handleOpenEdit(holding)}
                          className="text-blue-600 hover:text-blue-800 text-xs font-medium transition-colors"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleOpenDelete(holding)}
                          className="text-red-500 hover:text-red-700 text-xs font-medium transition-colors"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ================================================================ */}
      {/* Add / Edit Modal                                                  */}
      {/* ================================================================ */}
      <HoldingForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
        initialData={editingHolding}
      />

      {/* ================================================================ */}
      {/* Delete Confirmation                                               */}
      {/* ================================================================ */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="确认删除"
        message={
          deletingHolding
            ? `确定要删除 ${deletingHolding.name} 吗？此操作不可撤销。`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        confirmLabel="删除"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
}
