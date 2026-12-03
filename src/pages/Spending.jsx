import React, { useMemo } from 'react';
import { CreditCard, Layers, TrendingDown } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatMonthLabel, formatShortDate } from '../utils/formatters';
import SummaryCard from '../components/SummaryCard';
import { CategorySpendingChart } from '../components/SpendingChart';
import CategoryIcon from '../components/CategoryIcon';
import EmptyState from '../components/EmptyState';

export function Spending() {
  const {
    transactions,
    categorySpending,
    categoryMap,
    selectedMonth,
    user,
    openNewTransactionModal,
  } = useFinance();

  const monthExpenses = useMemo(
    () =>
      transactions
        .filter((tx) => tx.type === 'expense' && tx.date.startsWith(selectedMonth))
        .sort((a, b) => b.amount - a.amount),
    [transactions, selectedMonth]
  );

  const totalSpent = useMemo(
    () => monthExpenses.reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0),
    [monthExpenses]
  );

  const topCategory = categorySpending[0];
  const avgTransaction =
    monthExpenses.length > 0 ? totalSpent / monthExpenses.length : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Spending Breakdown
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Expense distribution and largest outflows for {formatMonthLabel(selectedMonth)}.
        </p>
      </div>

      {/* Spending Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          title="Total Monthly Spend"
          amount={totalSpent}
          currency={user.currency}
          subtitle={`${monthExpenses.length} expense entries`}
          icon={CreditCard}
          highlight
        />
        <SummaryCard
          title="Average Outflow"
          amount={avgTransaction}
          currency={user.currency}
          subtitle="Per transaction"
          icon={TrendingDown}
        />
        <SummaryCard
          title={topCategory ? `Top: ${topCategory.name}` : 'Top Category'}
          amount={topCategory ? topCategory.amount : 0}
          currency={user.currency}
          subtitle={topCategory ? `${topCategory.share}% of spending` : 'No spending yet'}
          icon={Layers}
        />
      </div>

      {monthExpenses.length === 0 ? (
        <EmptyState
          title="No expenses logged this month"
          description="Log an expense to analyze your category breakdown and spending patterns."
          actionLabel="Log Expense"
          onAction={openNewTransactionModal}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Category Chart */}
          <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
              Category Allocation
            </h3>
            <CategorySpendingChart
              data={categorySpending}
              currency={user.currency}
              height={240}
            />
          </div>

          {/* Ranked Category Table */}
          <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
              Spending by Category
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {categorySpending.map((item) => {
                const cat = categoryMap[item.categoryId];
                return (
                  <div
                    key={item.categoryId}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${item.color}15`,
                          color: item.color,
                        }}
                      >
                        <CategoryIcon name={cat?.icon} size={15} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {item.name}
                        </p>
                        <div className="mt-1 h-1.5 w-32 sm:w-44 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${item.share}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {formatCurrency(item.amount, user.currency)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.share}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Largest Individual Expenses */}
          <div className="xl:col-span-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Largest Expenses ({formatMonthLabel(selectedMonth)})
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {monthExpenses.slice(0, 6).map((tx) => {
                const cat = categoryMap[tx.categoryId];
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {tx.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {cat?.name || 'Other'} · {formatShortDate(tx.date)}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                      {formatCurrency(tx.amount, user.currency)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Spending;
