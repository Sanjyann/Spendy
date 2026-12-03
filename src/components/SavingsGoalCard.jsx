import React, { useState } from 'react';
import { Calendar, PiggyBank, Plus, Trash2 } from 'lucide-react';
import { formatCurrency, formatShortDate } from '../utils/formatters';

export function SavingsGoalCard({
  goal,
  currency = 'USD',
  onContribute,
  onDelete,
}) {
  const [contributionInput, setContributionInput] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const percent =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
      : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const isCompleted = goal.currentAmount >= goal.targetAmount;

  const handleContributeSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(contributionInput);
    if (!Number.isNaN(val) && val > 0 && onContribute) {
      onContribute(goal.id, val);
      setContributionInput('');
      setIsAdding(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#079B68]/10 text-[#079B68]">
              <PiggyBank size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {goal.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span>{goal.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Calendar size={11} />
                  {formatShortDate(goal.targetDate)}
                </span>
              </p>
            </div>
          </div>

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(goal)}
              aria-label={`Delete ${goal.title}`}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-2">
          <div>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {formatCurrency(goal.currentAmount, currency)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              of {formatCurrency(goal.targetAmount, currency)} target
            </p>
          </div>
          <span className="text-sm font-semibold text-[#079B68] tabular-nums">
            {percent}%
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-[#079B68] transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3.5">
        {isAdding ? (
          <form onSubmit={handleContributeSubmit} className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              step="0.01"
              value={contributionInput}
              onChange={(e) => setContributionInput(e.target.value)}
              placeholder="Amount"
              aria-label="Contribution amount"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg bg-[#079B68] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#068257] whitespace-nowrap shrink-0"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              {isCompleted
                ? 'Goal achieved'
                : `${formatCurrency(remaining, currency)} left · ${formatCurrency(
                    goal.monthlyContribution,
                    currency,
                    { maximumFractionDigits: 0 }
                  )}/mo`}
            </span>
            {!isCompleted && onContribute && (
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className="inline-flex items-center gap-1 font-semibold text-[#079B68] hover:text-[#068257] whitespace-nowrap shrink-0"
              >
                <Plus size={14} />
                <span>Contribute</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SavingsGoalCard;
