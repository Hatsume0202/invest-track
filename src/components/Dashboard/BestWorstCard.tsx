import type { Holding } from '../../types';

interface BestWorstCardProps {
  title: string;
  holding: { holding: Holding; amount: number; percent: number } | null;
  icon: string;
  iconBgColor: string;
}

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

export default function BestWorstCard({
  title,
  holding,
  icon,
  iconBgColor,
}: BestWorstCardProps) {
  if (!holding) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <div
            className={`${iconBgColor} w-8 h-8 rounded-lg flex items-center justify-center text-sm`}
          >
            {icon}
          </div>
          <h3 className="text-sm font-semibold text-blue-600">{title}</h3>
        </div>
        <p className="text-gray-400 text-sm text-center py-6">暂无持仓数据</p>
      </div>
    );
  }

  const { amount, percent } = holding;
  // Chinese convention: red for profit, green for loss
  const profitColor =
    amount > 0
      ? 'text-red-600'
      : amount < 0
        ? 'text-green-600'
        : 'text-gray-500';

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <div
          className={`${iconBgColor} w-8 h-8 rounded-lg flex items-center justify-center text-sm`}
        >
          {icon}
        </div>
        <h3 className="text-sm font-semibold text-blue-600">{title}</h3>
      </div>
      <p className="text-base font-semibold text-gray-800 mb-2">
        {holding.holding.name}
        <span className="text-sm text-gray-400 ml-1">
          ({holding.holding.code})
        </span>
      </p>
      <p className={`text-2xl font-bold ${profitColor} mb-1`}>
        {formatPercent(percent)}
      </p>
      <p className={`text-sm ${profitColor}`}>{formatCurrency(amount)}</p>
    </div>
  );
}
