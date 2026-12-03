import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BellRing,
  PanelRightClose,
  PiggyBank,
  Search,
  SendHorizontal,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatRelativeTime } from '../utils/formatters';

function getItemVisual(kind) {
  switch (kind) {
    case 'budget_alert':
      return {
        Icon: AlertTriangle,
        boxClass: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
      };
    case 'savings_update':
      return {
        Icon: PiggyBank,
        boxClass: 'bg-[#079B68]/10 text-[#079B68]',
      };
    case 'monthly_spending':
      return {
        Icon: BellRing,
        boxClass: 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400',
      };
    default:
      return null;
  }
}

export function ActivityFeed({ isCollapsed = false, onClose }) {
  const {
    activityFeedItems,
    summary,
    budgets,
    savingsGoals,
    user,
  } = useFinance();

  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activityFeedItems.filter((item) => {
      if (tab === 'alerts' && item.kind === 'transaction') return false;
      if (tab === 'transactions' && item.kind !== 'transaction') return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        (item.statusLabel && item.statusLabel.toLowerCase().includes(q))
      );
    });
  }, [activityFeedItems, tab, query]);

  // Instant financial query response based on live local state
  const queryInsight = useMemo(() => {
    const activeQ = (submittedQuery || query).trim().toLowerCase();
    if (!activeQ) return null;

    if (activeQ.includes('balance') || activeQ.includes('total')) {
      return `Current total balance is ${formatCurrency(summary.totalBalance, user.currency)} with ${formatCurrency(summary.monthlySavings, user.currency)} saved this month.`;
    }
    if (activeQ.includes('budget') || activeQ.includes('limit')) {
      const topBudget = [...budgets].sort((a, b) => b.percentUsed - a.percentUsed)[0];
      return topBudget
        ? `Highest utilization: ${topBudget.categoryName} at ${topBudget.percentUsed}% (${formatCurrency(topBudget.remaining, user.currency)} remaining).`
        : 'No monthly budgets configured yet.';
    }
    if (activeQ.includes('saving') || activeQ.includes('goal')) {
      const totalSaved = savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);
      return `Across ${savingsGoals.length} savings goals, you have accumulated ${formatCurrency(totalSaved, user.currency)}.`;
    }
    if (activeQ.includes('income')) {
      return `Monthly income stands at ${formatCurrency(summary.monthlyIncome, user.currency)}.`;
    }
    if (activeQ.includes('expense') || activeQ.includes('spend')) {
      return `Monthly expenses total ${formatCurrency(summary.monthlyExpenses, user.currency)}.`;
    }
    return `Showing ${filteredItems.length} activity record${filteredItems.length === 1 ? '' : 's'} matching "${activeQ}".`;
  }, [submittedQuery, query, summary, budgets, savingsGoals, user.currency, filteredItems.length]);

  if (isCollapsed) return null;

  const handleQuerySubmit = (e) => {
    e.preventDefault();
    setSubmittedQuery(query.trim());
  };

  return (
    <section
      aria-label="Activity feed"
      className="flex h-full flex-col border-r border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-[#0E141B]"
    >
      {/* Feed Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Activity Feed
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Transactions · Alerts · Goals
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Collapse activity feed"
            title="Collapse activity feed"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <PanelRightClose size={16} />
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div className="grid grid-cols-3 rounded-lg bg-slate-200/60 dark:bg-slate-800/80 p-0.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'transactions', label: 'Ledger' },
            { id: 'alerts', label: 'Alerts' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Query Answer */}
      {queryInsight && (
        <div className="mx-4 mt-1 mb-1 rounded-lg border border-[#079B68]/25 bg-[#079B68]/[0.06] px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
          <div className="flex items-start justify-between gap-2">
            <p className="leading-relaxed">{queryInsight}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSubmittedQuery('');
              }}
              aria-label="Clear query"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Feed List */}
      <div className="flex-1 overflow-y-auto spendy-scroll divide-y divide-slate-200/70 dark:divide-slate-800/80 px-2">
        {filteredItems.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              No matching activity
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Try searching "budget", "savings", or a merchant name.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const visual = getItemVisual(item.kind);
            const isIncome = item.txType === 'income';

            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-lg px-2.5 py-3 hover:bg-white dark:hover:bg-[#111821] transition-colors"
              >
                {item.kind === 'transaction' ? (
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isIncome
                        ? 'bg-[#079B68]/10 text-[#079B68]'
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isIncome ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
                  </div>
                ) : (
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${visual.boxClass}`}
                  >
                    <visual.Icon size={15} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-[13px] font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </p>
                    {item.kind === 'transaction' && (
                      <span
                        className={`text-[13px] font-semibold tabular-nums shrink-0 ${
                          isIncome
                            ? 'text-[#079B68]'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {formatCurrency(
                          isIncome ? item.amount : -item.amount,
                          user.currency,
                          { showSign: true }
                        )}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {item.subtitle}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {item.statusLabel} · {formatRelativeTime(item.timestamp)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Search / Financial Query Input */}
      <form
        onSubmit={handleQuerySubmit}
        className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-3 shrink-0"
      >
        <div className="relative flex items-center">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or query (e.g. budget, balance)..."
            aria-label="Search or query financial activity"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F7F8FA] dark:bg-slate-900 py-2 pl-8 pr-9 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[#079B68] focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#079B68]/20 transition-colors"
          />
          <button
            type="submit"
            aria-label="Run activity query"
            className="absolute right-1.5 rounded-md p-1.5 text-[#079B68] hover:bg-[#079B68]/10 transition-colors"
          >
            <SendHorizontal size={14} />
          </button>
        </div>
      </form>
    </section>
  );
}

export default ActivityFeed;
