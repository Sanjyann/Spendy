import React, { useMemo } from 'react';
import { BarChart3, Download, PiggyBank, TrendingUp } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatMonthLabel } from '../utils/formatters';
import SummaryCard from '../components/SummaryCard';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import { BalanceTrendChart } from '../components/SpendingChart';

export function Reports() {
  const { monthlySeries, user } = useFinance();

  const totals = useMemo(() => {
    const totalIncome = monthlySeries.reduce((acc, m) => acc + m.income, 0);
    const totalExpenses = monthlySeries.reduce((acc, m) => acc + m.expenses, 0);
    const netSavings = totalIncome - totalExpenses;
    const avgRate =
      totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;
    return { totalIncome, totalExpenses, netSavings, avgRate };
  }, [monthlySeries]);

  const handleExportReport = () => {
    const headers = ['Month', 'Income', 'Expenses', 'Net Savings', 'Ending Balance'];
    const rows = monthlySeries.map((row) => [
      formatMonthLabel(row.monthKey),
      row.income.toFixed(2),
      row.expenses.toFixed(2),
      row.savings.toFixed(2),
      row.balance.toFixed(2),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', 'spendy-6-month-report.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Financial Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Six-month cashflow trends, net savings rate, and monthly ledger summary.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Download size={14} />
          <span>Export Report CSV</span>
        </button>
      </div>

      {/* 6-month KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          title="6-Month Total Income"
          amount={totals.totalIncome}
          currency={user.currency}
          subtitle="Jul – Dec 2026"
          icon={TrendingUp}
          highlight
        />
        <SummaryCard
          title="6-Month Total Expenses"
          amount={totals.totalExpenses}
          currency={user.currency}
          subtitle="Jul – Dec 2026"
          icon={BarChart3}
        />
        <SummaryCard
          title="6-Month Net Savings"
          amount={totals.netSavings}
          currency={user.currency}
          trend={`${totals.avgRate}% avg rate`}
          trendDirection={totals.netSavings >= 0 ? 'up' : 'down'}
          subtitle="Retained cashflow"
          icon={PiggyBank}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Monthly Income vs. Expenses
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Side-by-side comparison across the past six months
          </p>
          <IncomeExpenseChart data={monthlySeries} currency={user.currency} height={260} />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Cumulative Balance Growth
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            End-of-month combined account balance trajectory
          </p>
          <BalanceTrendChart data={monthlySeries} currency={user.currency} height={260} />
        </div>
      </div>

      {/* Monthly Statement Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Monthly Financial Statement
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3">Month</th>
                <th className="py-3 px-3 text-right">Income</th>
                <th className="py-3 px-3 text-right">Expenses</th>
                <th className="py-3 px-3 text-right">Net Savings</th>
                <th className="py-3 px-3 text-right">Savings Rate</th>
                <th className="py-3 pl-3 pr-5 text-right">Ending Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm tabular-nums">
              {monthlySeries.map((row) => {
                const rate =
                  row.income > 0 ? Math.round((row.savings / row.income) * 100) : 0;
                return (
                  <tr
                    key={row.monthKey}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 pl-5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                      {formatMonthLabel(row.monthKey)}
                    </td>
                    <td className="py-3 px-3 text-right text-[#079B68] font-medium">
                      {formatCurrency(row.income, user.currency)}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700 dark:text-slate-300">
                      {formatCurrency(row.expenses, user.currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrency(row.savings, user.currency, { showSign: true })}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-500 dark:text-slate-400">
                      {rate}%
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrency(row.balance, user.currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;
