import React, { useMemo, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import TransactionTable from '../components/TransactionTable';
import ConfirmationDialog from '../components/ConfirmationDialog';

export function Transactions() {
  const {
    transactions,
    categories,
    categoryMap,
    user,
    openNewTransactionModal,
    openEditTransactionModal,
    deleteTransaction,
  } = useFinance();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [txToDelete, setTxToDelete] = useState(null);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) return false;
        if (dateRange.start && tx.date < dateRange.start) return false;
        if (dateRange.end && tx.date > dateRange.end) return false;
        if (!q) return true;
        const catName = categoryMap[tx.categoryId]?.name?.toLowerCase() || '';
        return (
          tx.title.toLowerCase().includes(q) ||
          (tx.notes && tx.notes.toLowerCase().includes(q)) ||
          (tx.account && tx.account.toLowerCase().includes(q)) ||
          catName.includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, searchQuery, typeFilter, categoryFilter, dateRange, categoryMap]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach((tx) => {
      if (tx.type === 'income') income += Number(tx.amount) || 0;
      else expense += Number(tx.amount) || 0;
    });
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setDateRange({ start: '', end: '' });
  };

  const handleExportCsv = () => {
    const headers = ['Date', 'Title', 'Category', 'Type', 'Account', 'Amount', 'Notes'];
    const rows = filteredTransactions.map((tx) => [
      tx.date,
      `"${(tx.title || '').replace(/"/g, '""')}"`,
      `"${(categoryMap[tx.categoryId]?.name || 'Uncategorized').replace(/"/g, '""')}"`,
      tx.type,
      `"${(tx.account || '').replace(/"/g, '""')}"`,
      tx.amount.toFixed(2),
      `"${(tx.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'spendy-transactions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Transaction History
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Search, filter, edit, or export your recorded income and expense entries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search merchant, category, notes..."
            className="w-full sm:w-64"
            ariaLabel="Search transactions"
          />
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openNewTransactionModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#079B68] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#068257] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus size={14} />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <FilterPanel
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        categories={categories}
        onReset={handleResetFilters}
      />

      {/* Filtered Totals Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] px-4 py-3 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Filtered Income ({filteredTransactions.filter((t) => t.type === 'income').length})
          </span>
          <span className="text-sm font-semibold text-[#079B68] tabular-nums">
            {formatCurrency(totals.income, user.currency, { showSign: true })}
          </span>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] px-4 py-3 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Filtered Expenses ({filteredTransactions.filter((t) => t.type === 'expense').length})
          </span>
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatCurrency(-totals.expense, user.currency, { showSign: true })}
          </span>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] px-4 py-3 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">Net Cashflow</span>
          <span
            className={`text-sm font-semibold tabular-nums ${
              totals.net >= 0 ? 'text-[#079B68]' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatCurrency(totals.net, user.currency, { showSign: true })}
          </span>
        </div>
      </div>

      {/* Transactions Table */}
      <TransactionTable
        transactions={filteredTransactions}
        onEdit={openEditTransactionModal}
        onDelete={(tx) => setTxToDelete(tx)}
        emptyAction={openNewTransactionModal}
      />

      <ConfirmationDialog
        isOpen={Boolean(txToDelete)}
        title="Delete transaction"
        message={`Are you sure you want to delete "${txToDelete?.title}"?`}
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

export default Transactions;
