import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatShortDate } from '../utils/formatters';
import CategoryIcon from './CategoryIcon';
import EmptyState from './EmptyState';

export function TransactionTable({
  transactions,
  onEdit,
  onDelete,
  showActions = true,
  emptyAction,
}) {
  const { categoryMap, user } = useFinance();

  if (!transactions || transactions.length === 0) {
    return (
      <EmptyState
        title="No matching transactions"
        description="No income or expense records match your current view. Try clearing filters or record a new transaction."
        actionLabel={emptyAction ? 'New Transaction' : undefined}
        onAction={emptyAction}
      />
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-3 pl-5 pr-3">Description</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3">Type</th>
              <th className="py-3 px-3 text-right">Amount</th>
              {showActions && <th className="py-3 pl-3 pr-5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {transactions.map((tx) => {
              const cat = categoryMap[tx.categoryId];
              const isIncome = tx.type === 'income';
              return (
                <tr
                  key={tx.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 pl-5 pr-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${cat?.color || '#079B68'}15`,
                          color: cat?.color || '#079B68',
                        }}
                      >
                        <CategoryIcon name={cat?.icon} size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                          {tx.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {tx.account || 'Checking'}
                          {tx.notes ? ` · ${tx.notes}` : ''}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {cat?.name || 'Uncategorized'}
                  </td>

                  <td className="py-3.5 px-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {formatShortDate(tx.date)}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        isIncome
                          ? 'text-[#079B68]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft size={13} />
                      ) : (
                        <ArrowUpRight size={13} />
                      )}
                      {isIncome ? 'Income' : 'Expense'}
                    </span>
                  </td>

                  <td
                    className={`py-3.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                      isIncome
                        ? 'text-[#079B68]'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {formatCurrency(
                      isIncome ? tx.amount : -tx.amount,
                      user.currency,
                      { showSign: true }
                    )}
                  </td>

                  {showActions && (
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(tx)}
                            aria-label={`Edit ${tx.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                          >
                            <Pencil size={14} />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(tx)}
                            aria-label={`Delete ${tx.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked List */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
        {transactions.map((tx) => {
          const cat = categoryMap[tx.categoryId];
          const isIncome = tx.type === 'income';
          return (
            <div key={tx.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${cat?.color || '#079B68'}15`,
                      color: cat?.color || '#079B68',
                    }}
                  >
                    <CategoryIcon name={cat?.icon} size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {tx.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {cat?.name || 'Uncategorized'} · {formatShortDate(tx.date)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`text-sm font-semibold tabular-nums ${
                      isIncome
                        ? 'text-[#079B68]'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {formatCurrency(
                      isIncome ? tx.amount : -tx.amount,
                      user.currency,
                      { showSign: true }
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {isIncome ? 'Income' : 'Expense'}
                  </p>
                </div>
              </div>

              {showActions && (onEdit || onDelete) && (
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2.5 text-xs text-slate-500">
                  <span className="truncate">{tx.account || 'Checking'}</span>
                  <div className="flex items-center gap-3">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        className="font-medium text-slate-600 dark:text-slate-300 hover:text-[#079B68]"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(tx)}
                        className="font-medium text-red-600 dark:text-red-400"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TransactionTable;
