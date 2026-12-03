import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  PiggyBank,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatMonthLabel } from '../utils/formatters';
import SummaryCard from '../components/SummaryCard';
import {
  BalanceTrendChart,
  CategorySpendingChart,
} from '../components/SpendingChart';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import TransactionTable from '../components/TransactionTable';
import BudgetCard from '../components/BudgetCard';
import LoadingState from '../components/LoadingState';
import ConfirmationDialog from '../components/ConfirmationDialog';

export function Dashboard() {
  const {
    user,
    selectedMonth,
    summary,
    monthlySeries,
    categorySpending,
    transactions,
    budgets,
    isLoadingDemo,
    triggerBriefLoadingPreview,
    openNewTransactionModal,
    openEditTransactionModal,
    deleteTransaction,
  } = useFinance();

  const [txToDelete, setTxToDelete] = useState(null);

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6),
    [transactions]
  );

  const topBudgets = useMemo(
    () =>
      [...budgets]
        .filter((b) => b.month === selectedMonth)
        .sort((a, b) => b.percentUsed - a.percentUsed)
        .slice(0, 4),
    [budgets, selectedMonth]
  );

  const monthLabel = formatMonthLabel(selectedMonth);

  return (
    <div className="space-y-6">
      {/* Top context strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Overview for {monthLabel} · Sample demo dataset
          </p>
        </div>
        <button
          type="button"
          onClick={triggerBriefLoadingPreview}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <RefreshCw size={13} className={isLoadingDemo ? 'animate-spin' : ''} />
          <span>Refresh summary</span>
        </button>
      </div>

      {/* Financial Summary Cards */}
      {isLoadingDemo ? (
        <LoadingState variant="cards" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <SummaryCard
            title="Total Balance"
            amount={summary.totalBalance}
            currency={user.currency}
            trend="+4.8%"
            trendDirection="up"
            subtitle="All accounts"
            icon={Wallet}
            highlight
          />
          <SummaryCard
            title="Monthly Income"
            amount={summary.monthlyIncome}
            currency={user.currency}
            trend="+6.2%"
            trendDirection="up"
            subtitle={monthLabel}
            icon={ArrowDownLeft}
          />
          <SummaryCard
            title="Monthly Expenses"
            amount={summary.monthlyExpenses}
            currency={user.currency}
            trend="-3.1%"
            trendDirection="up"
            subtitle={monthLabel}
            icon={ArrowUpRight}
          />
          <SummaryCard
            title="Monthly Savings"
            amount={summary.monthlySavings}
            currency={user.currency}
            trend={`${summary.savingsRate}% rate`}
            trendDirection={summary.monthlySavings >= 0 ? 'up' : 'down'}
            subtitle="Net retained"
            icon={PiggyBank}
          />
        </div>
      )}

      {/* Charts Row: Balance Trend + Income vs Expenses */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Financial Balance Trend
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                6-month net balance progression (Jul – Dec 2026)
              </p>
            </div>
            <Link
              to="/reports"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#079B68] hover:text-[#068257] whitespace-nowrap shrink-0"
            >
              <span>Reports</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          <BalanceTrendChart data={monthlySeries} currency={user.currency} height={240} />
        </div>

        <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Income vs. Expenses
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Monthly cash inflow compared against total spending
              </p>
            </div>
            <Link
              to="/spending"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#079B68] hover:text-[#068257] whitespace-nowrap shrink-0"
            >
              <span>Breakdown</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          <IncomeExpenseChart data={monthlySeries} currency={user.currency} height={240} />
        </div>
      </div>

      {/* Category-Wise Spending + Monthly Budgets */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Category-wise Spending
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Distribution for {monthLabel}
              </p>
            </div>
            <Link
              to="/spending"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#079B68] hover:text-[#068257] whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          <CategorySpendingChart
            data={categorySpending}
            currency={user.currency}
            height={220}
          />
        </div>

        <div className="xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Monthly Budgets
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Spending limit vs. remaining allowance
              </p>
            </div>
            <Link
              to="/budgets"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#079B68] hover:text-[#068257] whitespace-nowrap shrink-0"
            >
              <span>Manage budgets</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {topBudgets.map((budget) => (
              <BudgetCard
                key={budget.id}
                budget={budget}
                currency={user.currency}
                compact
              />
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Transactions
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Latest recorded income and expense entries
            </p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#079B68] hover:text-[#068257] whitespace-nowrap shrink-0"
          >
            <span>All transactions</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {isLoadingDemo ? (
          <LoadingState rows={5} />
        ) : (
          <TransactionTable
            transactions={recentTransactions}
            onEdit={openEditTransactionModal}
            onDelete={(tx) => setTxToDelete(tx)}
            emptyAction={openNewTransactionModal}
          />
        )}
      </div>

      <ConfirmationDialog
        isOpen={Boolean(txToDelete)}
        title="Delete transaction"
        message={`Remove "${txToDelete?.title}" from your transaction ledger? This updates your dashboard metrics immediately.`}
        confirmLabel="Delete"
        onCancel={() => setTxToDelete(null)}
        onConfirm={() => {
          if (txToDelete) deleteTransaction(txToDelete.id);
          setTxToDelete(null);
        }}
      />
    </div>
  );
}

export default Dashboard;
