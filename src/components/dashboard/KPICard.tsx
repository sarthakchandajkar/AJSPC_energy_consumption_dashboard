import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  unit?: string;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  iconBg?: string;
  accent?: string;
  subtitle?: string;
}

export default function KPICard({
  title,
  value,
  unit,
  change,
  changeLabel,
  icon,
  iconBg = 'bg-emerald-500/15',
  accent = 'text-emerald-400',
  subtitle,
}: KPICardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className={`text-2xl font-bold ${accent}`}>{value}</span>
            {unit && <span className="text-slate-400 text-sm">{unit}</span>}
          </div>
          {subtitle && <p className="text-slate-500 text-xs mt-1">{subtitle}</p>}
          {change !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-xs ${isPositive ? 'text-red-400' : isNegative ? 'text-emerald-400' : 'text-slate-500'}`}>
              {isPositive ? <TrendingUp size={12} /> : isNegative ? <TrendingDown size={12} /> : <Minus size={12} />}
              <span>{Math.abs(change).toFixed(1)}% {changeLabel ?? 'vs yesterday'}</span>
            </div>
          )}
        </div>
        <div className={`${iconBg} p-2.5 rounded-lg ${accent}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
