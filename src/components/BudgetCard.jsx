import React from 'react';
import { AlertTriangle, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import CategoryIcon from './CategoryIcon';

export function BudgetCard({
  budget,
  currency = 'USD',
  onEdit,
  onDelete,
  compact = false,
}) {
  const clampedPercent = Math.min(100, Math.max(0, budget.percentUsed));

  const barColor =
    budget.status === 'exceeded'
      ? 'bg-red-600'
      : budget.status === 'warning'
      ? 'bg-amber-500'
      : 'bg-[#079B68]';

  const statusMeta =
    budget.status === 'exceeded'
      ? {
          label: 'Over limit',
          textClass: 'text-red-600 dark:text-red-400',
          Icon: AlertTriangle,
        }
      : budget.status === 'warning'
      ? {
          label: 'Approaching limit',
          textClass: 'text-amber-600 dark:text-amber-400',
          Icon: AlertTriangle,
        }
      : {
          label: 'On track',
          textClass: 'text-[#079B68]',
          Icon: CheckCircle2,
        };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: `${budget.categoryColor}15`,
              color: budget.categoryColor,
            }}
          >
            <CategoryIcon name={budget.categoryIcon} size={17} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {budget.categoryName}
            </h3>
            <p className={`mt-0.5 inline-flex items-center gap-1 text-xs font-medium ${statusMeta.textClass}`}>
              <statusMeta.Icon size={12} />
              <span>{statusMeta.label}</span>
              <span className="text-slate-400 font-normal">·</span>
              <span className="tabular-nums">{budget.percentUsed}% used</span>
            </p>
          </div>
        </div>

        {!compact && (onEdit || onDelete) && (
          <div className="flex items-center gap-1 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(budget)}
                aria-label={`Edit ${budget.categoryName} budget`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <Pencil size={14} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(budget)}
                aria-label={`Delete ${budget.categoryName} budget`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
        <div>
          <p className="text-slate-500 dark:text-slate-400">Spent</p>
          <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatCurrency(budget.spent, currency)}
          </p>
        </div>
        <div>
          <p className="text-slate-500 dark:text-slate-400">Limit</p>
          <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatCurrency(budget.limit, currency)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-slate-500 dark:text-slate-400">Remaining</p>
          <p
            className={`mt-0.5 font-semibold tabular-nums ${
              budget.remaining < 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-[#079B68]'
            }`}
          >
            {formatCurrency(budget.remaining, currency)}
          </p>
        </div>
      </div>
    </div>
  );
}

export default BudgetCard;
