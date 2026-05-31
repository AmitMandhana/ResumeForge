import { clsx } from 'clsx';

export default function Progress({ value = 0, max = 100, className = '', color = 'primary', showLabel = false }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const colorMap = {
    primary: 'bg-primary-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
  };

  return (
    <div className={clsx('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between mb-1">
          <span className="text-xs text-gray-400">Progress</span>
          <span className="text-xs text-gray-300 font-semibold">{Math.round(pct)}%</span>
        </div>
      )}
      <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all duration-500 ease-out', colorMap[color] || colorMap.primary)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
