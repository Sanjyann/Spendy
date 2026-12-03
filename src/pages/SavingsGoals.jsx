import React, { useMemo, useState } from 'react';
import { PiggyBank, Plus, Target, TrendingUp, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import SummaryCard from '../components/SummaryCard';
import SavingsGoalCard from '../components/SavingsGoalCard';
import EmptyState from '../components/EmptyState';
import ConfirmationDialog from '../components/ConfirmationDialog';

export function SavingsGoals() {
  const {
    savingsGoals,
    user,
    addSavingsGoal,
    contributeToGoal,
    deleteSavingsGoal,
  } = useFinance();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Safety Net');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [targetDate, setTargetDate] = useState('2027-06-30');
  const [formError, setFormError] = useState('');
  const [goalToDelete, setGoalToDelete] = useState(null);

  const summary = useMemo(() => {
    const saved = savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);
    const target = savingsGoals.reduce((acc, g) => acc + g.targetAmount, 0);
    const monthly = savingsGoals.reduce((acc, g) => acc + g.monthlyContribution, 0);
    const pct = target > 0 ? Math.round((saved / target) * 100) : 0;
    return { saved, target, monthly, pct };
  }, [savingsGoals]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const targetNum = parseFloat(targetAmount);
    const initialNum = parseFloat(currentAmount || '0');
    if (!title.trim()) {
      setFormError('Enter a goal name.');
      return;
    }
    if (Number.isNaN(targetNum) || targetNum <= 0) {
      setFormError('Target amount must be greater than zero.');
      return;
    }
    addSavingsGoal({
      title: title.trim(),
      category,
      targetAmount: targetNum,
      currentAmount: Number.isNaN(initialNum) ? 0 : initialNum,
      monthlyContribution: parseFloat(monthlyContribution || '150') || 150,
      targetDate,
    });
    setTitle('');
    setTargetAmount('');
    setCurrentAmount('');
    setMonthlyContribution('');
    setFormError('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Savings Goals
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Allocate reserves toward upcoming milestones and log contributions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#079B68] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#068257] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus size={14} />
          <span>New Goal</span>
        </button>
      </div>

      {/* Goals Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          title="Total Saved"
          amount={summary.saved}
          currency={user.currency}
          trend={`${summary.pct}% funded`}
          trendDirection="up"
          subtitle={`${savingsGoals.length} active goals`}
          icon={PiggyBank}
          highlight
        />
        <SummaryCard
          title="Combined Targets"
          amount={summary.target}
          currency={user.currency}
          subtitle={`${formatCurrency(
            Math.max(0, summary.target - summary.saved),
            user.currency
          )} remaining`}
          icon={Target}
        />
        <SummaryCard
          title="Planned Monthly Saving"
          amount={summary.monthly}
          currency={user.currency}
          subtitle="Across active milestones"
          icon={TrendingUp}
        />
      </div>

      {/* Goals Grid */}
      {savingsGoals.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="No savings goals yet"
          description="Create a target milestone to track progress toward an emergency fund, travel, or major purchase."
          actionLabel="Create Savings Goal"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savingsGoals.map((goal) => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              currency={user.currency}
              onContribute={contributeToGoal}
              onDelete={(g) => setGoalToDelete(g)}
            />
          ))}
        </div>
      )}

      {/* New Goal Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="goal-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3
                id="goal-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Create Savings Goal
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close goal modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="goal-title"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Goal Title
                </label>
                <input
                  id="goal-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Emergency Reserve"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="goal-target"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Target Amount
                  </label>
                  <input
                    id="goal-target"
                    type="number"
                    min="1"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="5000"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="goal-initial"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Starting Saved
                  </label>
                  <input
                    id="goal-initial"
                    type="number"
                    min="0"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="goal-monthly"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Monthly Pace
                  </label>
                  <input
                    id="goal-monthly"
                    type="number"
                    min="1"
                    value={monthlyContribution}
                    onChange={(e) => setMonthlyContribution(e.target.value)}
                    placeholder="250"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="goal-date"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Target Date
                  </label>
                  <input
                    id="goal-date"
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="goal-category"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Goal Category
                </label>
                <select
                  id="goal-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
                >
                  <option value="Safety Net">Safety Net</option>
                  <option value="Travel">Travel</option>
                  <option value="Workspace">Workspace</option>
                  <option value="Investing">Investing</option>
                  <option value="Home">Home</option>
                </select>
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
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(goalToDelete)}
        title="Delete savings goal"
        message={`Remove "${goalToDelete?.title}" from your savings goals?`}
        confirmLabel="Delete"
        onCancel={() => setGoalToDelete(null)}
        onConfirm={() => {
          if (goalToDelete) deleteSavingsGoal(goalToDelete.id);
          setGoalToDelete(null);
        }}
      />
    </div>
  );
}

export default SavingsGoals;
