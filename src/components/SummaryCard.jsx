import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function SummaryCard({
  title,
  amount,
  currency = 'USD',
  subtitle,
  trend,
  trendDirection = 'up',
  icon: Icon,
  highlight = false,
}) {
  return (
    <div
      className={`rounded-xl border p-5 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
        highlight
          ? 'border-[#079B68]/30 bg-white dark:bg-[#111821]'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {title}
        </span>
        {Icon && (
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
              highlight
                ? 'bg-[#079B68]/10 text-[#079B68]'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Icon size={16} />
          </div>
        )}
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
        {formatCurrency(amount, currency)}
      </p>

      {(trend || subtitle) && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          {trend && (
            <span
              className={`inline-flex items-center gap-1 font-medium tabular-nums ${
                trendDirection === 'up'
                  ? 'text-[#079B68]'
                  : trendDirection === 'down'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {trendDirection === 'up' ? (
                <TrendingUp size={13} />
              ) : trendDirection === 'down' ? (
                <TrendingDown size={13} />
              ) : null}
              {trend}
            </span>
          )}
          {trend && subtitle && <span aria-hidden="true">·</span>}
          {subtitle && <span className="truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}

export default SummaryCard;
