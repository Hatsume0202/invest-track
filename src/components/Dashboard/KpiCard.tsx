interface KpiCardProps {
  icon: string;
  title: string;
  value: string;
  valueColor: string;
  bgColor: string;
  iconBgColor: string;
}

export default function KpiCard({
  icon,
  title,
  value,
  valueColor,
  bgColor,
  iconBgColor,
}: KpiCardProps) {
  return (
    <div
      className={`${bgColor} rounded-lg shadow-sm p-4 flex items-center gap-4`}
    >
      <div
        className={`${iconBgColor} w-12 h-12 rounded-lg flex items-center justify-center text-xl shrink-0`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{title}</p>
        <p className={`text-2xl font-bold truncate ${valueColor}`}>{value}</p>
      </div>
    </div>
  );
}
