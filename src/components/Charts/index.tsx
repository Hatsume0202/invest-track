import { useMemo } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import {
  formatCurrency,
  calculateMarketValue,
  calculateProfit,
} from '../../utils/calculations';

const COLORS = [
  '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE',
  '#1D4ED8', '#2563EB', '#F59E0B', '#10B981', '#EF4444',
  '#8B5CF6', '#EC4899', '#F97316', '#84CC16', '#06B6D4',
  '#6366F1', '#D946EF', '#14B8A6', '#E11D48', '#7C3AED',
];

interface PieTooltipPayloadItem {
  name: string;
  value: number;
}

function PieTooltipContent({ active, payload }: { active?: boolean; payload?: PieTooltipPayloadItem[] }) {
  if (!active || !payload || !payload.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-white px-3 py-2 rounded-lg shadow border text-sm">
      <p className="font-medium">{name}</p>
      <p className="text-gray-600">{formatCurrency(value)}</p>
    </div>
  );
}

function ReturnsTooltipContent({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white px-3 py-2 rounded-lg shadow border text-sm">
      <p className="font-medium">日期: {label}</p>
      <p className="text-gray-600">总收益: {formatCurrency(payload[0].value)}</p>
    </div>
  );
}

function BarTooltipContent({ active, payload, label, marketValueData }: { active?: boolean; payload?: { value: number }[]; label?: string; marketValueData: { name: string; shortName: string; value: number }[] }) {
  if (!active || !payload || !payload.length) return null;
  const item = marketValueData.find((d) => d.shortName === label);
  return (
    <div className="bg-white px-3 py-2 rounded-lg shadow border text-sm">
      <p className="font-medium">{item?.name || label}</p>
      <p className="text-gray-600">市值: {formatCurrency(payload[0].value)}</p>
    </div>
  );
}

function renderPieLabel({ name, percent }: { name: string; percent: number }) {
  return `${name} ${(percent * 100).toFixed(1)}%`;
}

export default function Charts() {
  const { state } = usePortfolio();
  const { holdings } = state;

  // ── Allocation Pie Data ──────────────────────────────────────────────────
  const allocationData = useMemo(
    () =>
      holdings.map((h) => ({
        name: h.name,
        value: calculateMarketValue(h),
      })),
    [holdings],
  );

  // ── Returns Trend Data ───────────────────────────────────────────────────
  const returnsData = useMemo(() => {
    if (holdings.length === 0) return [];

    // Collect all dates from all holdings
    const dateMap = new Map<string, number>();

    holdings.forEach((h) => {
      const cost = h.buyPrice * h.quantity;
      h.dailyPrices.forEach((dp) => {
        const marketValue = dp.price * h.quantity;
        const profit = marketValue - cost;
        dateMap.set(dp.date, (dateMap.get(dp.date) || 0) + profit);
      });
    });

    // Sort dates chronologically
    const sorted = Array.from(dateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, profit]) => ({
        date,
        profit: Math.round(profit * 100) / 100,
      }));

    // Limit to at most 300 points to prevent performance issues
    if (sorted.length > 300) {
      const step = Math.ceil(sorted.length / 300);
      return sorted.filter((_, i) => i % step === 0 || i === sorted.length - 1);
    }

    return sorted;
  }, [holdings]);

  const totalProfit = useMemo(
    () => holdings.reduce((sum, h) => sum + calculateProfit(h), 0),
    [holdings],
  );

  // ── Market Value Distribution ────────────────────────────────────────────
  const marketValueData = useMemo(
    () =>
      holdings.map((h) => ({
        name: h.name,
        shortName: h.name.length > 5 ? h.name.slice(0, 5) + '…' : h.name,
        value: calculateMarketValue(h),
      })),
    [holdings],
  );

  return (
    <div className="p-6 space-y-6">
      {/* ────── 资产配置 ────── */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">资产配置</h3>
        {holdings.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400 text-base">
            暂无数据
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={allocationData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={renderPieLabel}
              >
                {allocationData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltipContent />} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ────── 收益趋势 ────── */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">收益趋势</h3>
        {returnsData.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400 text-base">
            暂无数据
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={returnsData}>
              <defs>
                <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={totalProfit >= 0 ? '#ef4444' : '#22c55e'}
                    stopOpacity={0.15}
                  />
                  <stop
                    offset="95%"
                    stopColor={totalProfit >= 0 ? '#ef4444' : '#22c55e'}
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<ReturnsTooltipContent />} />
              <Area
                type="monotone"
                dataKey="profit"
                stroke="#3B82F6"
                fill="url(#profitGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ────── 市值分布 ────── */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">市值分布</h3>
        {holdings.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400 text-base">
            暂无数据
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={marketValueData}>
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#93C5FD" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="shortName" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                content={<BarTooltipContent marketValueData={marketValueData} />}
              />
              <Bar
                dataKey="value"
                fill="url(#barGradient)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
