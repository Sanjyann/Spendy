import React, { useMemo, useState } from 'react';
import { Plus, Target, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatMonthLabel } from '../utils/formatters';
import BudgetCard from '../components/BudgetCard';
import EmptyState from '../components/EmptyState';
import ConfirmationDialog from '../components/ConfirmationDialog';

export function Budgets() {
  const {
    budgets,
    categories,
    selectedMonth,
    user,
    saveBudget,
    deleteBudget,
  } = useFinance();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [categoryId, setCategoryId] = useState('');
  const [limit, setLimit] = useState('');
  const [alertThreshold, setAlertThreshold] = useState('80');
  const [formError, setFormError] = useState('');
  const [budgetToDelete, setBudgetToDelete] = useState(null);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const monthBudgets = useMemo(
    () => budgets.filter((b) => b.month === selectedMonth),
    [budgets, selectedMonth]
  );

  const totals = useMemo(() => {
    const totalLimit = monthBudgets.reduce((acc, b) => acc + b.limit, 0);
    const totalSpent = monthBudgets.reduce((acc, b) => acc + b.spent, 0);
    const remaining = totalLimit - totalSpent;
    const pct = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
    return { totalLimit, totalSpent, remaining, pct };
  }, [monthBudgets]);

  const openCreateModal = () => {
    setEditingBudget(null);
    setCategoryId(expenseCategories[0]?.id || '');
    setLimit('300');
    setAlertThreshold('80');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setCategoryId(budget.categoryId);
    setLimit(String(budget.limit));
    setAlertThreshold(String(budget.alertThreshold || 80));
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericLimit = parseFloat(limit);
    if (!categoryId) {
      setFormError('Select an expense category.');
      return;
    }
    if (Number.isNaN(numericLimit) || numericLimit <= 0) {
      setFormError('Monthly limit must be greater than zero.');
      return;
    }
    saveBudget({
      categoryId,
      limit: numericLimit,
      month: selectedMonth,
      alertThreshold: Number(alertThreshold) || 80,
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Monthly Budgets
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track category spending limits and remaining allowances for{' '}
            {formatMonthLabel(selectedMonth)}.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#079B68] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#068257] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus size={14} />
          <span>Set Budget</span>
        </button>
      </div>

      {/* Overall Budget Summary */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Monthly Limit</p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {formatCurrency(totals.totalLimit, user.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Spent</p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {formatCurrency(totals.totalSpent, user.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Remaining Budget</p>
            <p
              className={`mt-1 text-xl font-bold tabular-nums ${
                totals.remaining < 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-[#079B68]'
              }`}
            >
              {formatCurrency(totals.remaining, user.currency)}
            </p>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500 dark:text-slate-400">Overall utilization</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {totals.pct}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  totals.pct >= 100
                    ? 'bg-red-600'
                    : totals.pct >= 80
                    ? 'bg-amber-500'
                    : 'bg-[#079B68]'
                }`}
                style={{ width: `${Math.min(100, totals.pct)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Budget Cards Grid */}
      {monthBudgets.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No budgets configured for this month"
          description="Set a monthly spending limit on any expense category to monitor utilization."
          actionLabel="Set First Budget"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {monthBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              currency={user.currency}
              onEdit={openEditModal}
              onDelete={(b) => setBudgetToDelete(b)}
            />
          ))}
        </div>
      )}

      {/* Set / Edit Budget Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="budget-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3
                id="budget-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {editingBudget ? 'Update Monthly Budget' : 'Set Monthly Budget'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close budget modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="budget-category"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Expense Category
                </label>
                <select
                  id="budget-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={Boolean(editingBudget)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none disabled:opacity-60"
                >
                  {expenseCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="budget-limit"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Monthly Limit ({user.currency})
                </label>
                <input
                  id="budget-limit"
                  type="number"
                  min="1"
                  step="1"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="budget-threshold"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Alert Threshold (%)
                </label>
                <input
                  id="budget-threshold"
                  type="number"
                  min="50"
                  max="100"
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#079B68] px-4 py-2 text-sm font-medium text-white hover:bg-[#068257]"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(budgetToDelete)}
        title="Remove monthly budget"
        message={`Remove the ${budgetToDelete?.categoryName} budget limit for ${formatMonthLabel(
          selectedMonth
        )}?`}
        confirmLabel="Remove"
        onCancel={() => setBudgetToDelete(null)}
        onConfirm={() => {
          if (budgetToDelete) deleteBudget(budgetToDelete.id);
          setBudgetToDelete(null);
        }}
      />
    </div>
  );
}

export default Budgets;
