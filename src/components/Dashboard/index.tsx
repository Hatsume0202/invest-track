import { usePortfolio } from '../../context/PortfolioContext';
import {
  calculateTotalValue,
  calculateProfit,
  calculateProfitPercent,
} from '../../utils/calculations';
import KpiCard from './KpiCard';
import BestWorstCard from './BestWorstCard';
import type { Holding } from '../../types';

// ---------------------------------------------------------------------------
// Local formatters (¥ CNY per spec)
// ---------------------------------------------------------------------------

function formatCurrency(value: number): string {
  return (
    '¥' +
    value.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function formatPercent(value: number): string {
  if (value === 0) return '0.00%';
  const pct = (value * 100).toFixed(2);
  return value > 0 ? `+${pct}%` : `${pct}%`;
}

// Chinese convention: red for profit, green for loss
function profitTextColor(value: number): string {
  if (value > 0) return 'text-red-600';
  if (value < 0) return 'text-green-600';
  return 'text-gray-800';
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type HoldingWithGL = { holding: Holding; amount: number; percent: number };

function findBestPerformer(holdings: Holding[]): HoldingWithGL | null {
  if (holdings.length === 0) return null;
  return holdings
    .map((h) => ({ holding: h, amount: calculateProfit(h), percent: calculateProfitPercent(h) }))
    .reduce((best, curr) => (curr.percent > best.percent ? curr : best));
}

function findWorstPerformer(holdings: Holding[]): HoldingWithGL | null {
  if (holdings.length === 0) return null;
  return holdings
    .map((h) => ({ holding: h, amount: calculateProfit(h), percent: calculateProfitPercent(h) }))
    .reduce((worst, curr) => (curr.percent < worst.percent ? curr : worst));
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function Dashboard() {
  const { state } = usePortfolio();
  const { holdings } = state;
  const hasHoldings = holdings.length > 0;

  // Compute portfolio-level metrics
  const totalValue = calculateTotalValue(holdings);
  const totalCost = holdings.reduce(
    (sum, h) => sum + h.buyPrice * h.quantity,
    0,
  );
  const totalProfit = holdings.reduce(
    (sum, h) => sum + calculateProfit(h),
    0,
  );
  const totalProfitPercent = totalCost > 0 ? totalProfit / totalCost : 0;

  const bestPerformer = hasHoldings ? findBestPerformer(holdings) : null;
  const worstPerformer = hasHoldings ? findWorstPerformer(holdings) : null;
  const recentHoldings = [...holdings].reverse().slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold text-blue-800">仪表板</h2>

      {/* ---- KPI Cards ---- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <KpiCard
          icon="💰"
          title="总资产"
          value={formatCurrency(totalValue)}
          valueColor="text-blue-800"
          bgColor="bg-blue-50"
          iconBgColor="bg-blue-100"
        />
        <KpiCard
          icon="📈"
          title="总收益"
          value={formatCurrency(totalProfit)}
          valueColor={profitTextColor(totalProfit)}
          bgColor="bg-red-50"
          iconBgColor="bg-red-100"
        />
        <KpiCard
          icon="📊"
          title="收益率"
          value={formatPercent(totalProfitPercent)}
          valueColor={profitTextColor(totalProfitPercent)}
          bgColor="bg-orange-50"
          iconBgColor="bg-orange-100"
        />
        <KpiCard
          icon="🗂️"
          title="持仓数量"
          value={`${holdings.length}`}
          valueColor="text-purple-800"
          bgColor="bg-purple-50"
          iconBgColor="bg-purple-100"
        />
      </div>

      {/* ---- Best / Worst Performers ---- */}
      <section>
        <h3 className="text-base font-semibold text-blue-600 mb-3">
          表现排行
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BestWorstCard
            title="最优收益"
            holding={bestPerformer}
            icon="🏆"
            iconBgColor="bg-yellow-100"
          />
          <BestWorstCard
            title="最差收益"
            holding={worstPerformer}
            icon="📉"
            iconBgColor="bg-gray-100"
          />
        </div>
      </section>

      {/* ---- Recent Holdings ---- */}
      <section>
        <h3 className="text-base font-semibold text-blue-600 mb-3">
          最近持仓
        </h3>
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {recentHoldings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">
                      代码
                    </th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">
                      名称
                    </th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">
                      现价
                    </th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">
                      收益
                    </th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">
                      收益率
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentHoldings.map((holding) => {
                    const profit = calculateProfit(holding);
                    const profitPct = calculateProfitPercent(holding);
                    const colorClass = profitTextColor(profit);

                    return (
                      <tr
                        key={holding.id}
                        className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-gray-600 font-mono">
                          {holding.code}
                        </td>
                        <td className="px-4 py-3 text-gray-800 font-medium">
                          {holding.name}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-800">
                          {formatCurrency(holding.currentPrice)}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-medium ${colorClass}`}
                        >
                          {formatCurrency(profit)}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-medium ${colorClass}`}
                        >
                          {formatPercent(profitPct)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">
              <p className="text-4xl mb-2">📋</p>
              <p className="text-sm">暂无持仓数据</p>
              <p className="text-xs mt-1">
                前往"持仓"页面添加您的第一笔持仓
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
