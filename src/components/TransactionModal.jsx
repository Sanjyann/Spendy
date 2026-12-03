import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

const ACCOUNTS = ['Checking ••4821', 'Emerald Card ••9104', 'Savings ••7720', 'Brokerage ••3309'];

export function TransactionModal() {
  const {
    isTransactionModalOpen,
    editingTransaction,
    closeTransactionModal,
    saveTransaction,
    categories,
  } = useFinance();

  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState('2026-12-03');
  const [account, setAccount] = useState(ACCOUNTS[0]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  useEffect(() => {
    if (!isTransactionModalOpen) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setCategoryId(editingTransaction.categoryId);
      setDate(editingTransaction.date);
      setAccount(editingTransaction.account || ACCOUNTS[0]);
      setNotes(editingTransaction.notes || '');
      setError('');
    } else {
      const defaultType = 'expense';
      const firstExpenseCat = categories.find((c) => c.type === defaultType);
      setType(defaultType);
      setTitle('');
      setAmount('');
      setCategoryId(firstExpenseCat?.id || '');
      setDate('2026-12-03');
      setAccount(ACCOUNTS[0]);
      setNotes('');
      setError('');
    }
  }, [isTransactionModalOpen, editingTransaction, categories]);

  useEffect(() => {
    if (!isTransactionModalOpen) return;
    const valid = filteredCategories.some((c) => c.id === categoryId);
    if (!valid && filteredCategories.length > 0) {
      setCategoryId(filteredCategories[0].id);
    }
  }, [type, filteredCategories, categoryId, isTransactionModalOpen]);

  useEffect(() => {
    if (!isTransactionModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeTransactionModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTransactionModalOpen, closeTransactionModal]);

  if (!isTransactionModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!title.trim()) {
      setError('Please enter a merchant or transaction description.');
      return;
    }
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!categoryId) {
      setError('Please choose a category.');
      return;
    }
    if (!date) {
      setError('Please select a transaction date.');
      return;
    }

    saveTransaction({
      type,
      title: title.trim(),
      amount: numericAmount,
      categoryId,
      date,
      account,
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <h2
              id="tx-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {editingTransaction ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Record an income deposit or expense entry in your local ledger.
            </p>
          </div>
          <button
            type="button"
            onClick={closeTransactionModal}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type Segmented Switch */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Transaction type
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1">
              {[
                { id: 'expense', label: 'Expense' },
                { id: 'income', label: 'Income' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setType(opt.id)}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                    type === opt.id
                      ? opt.id === 'income'
                        ? 'bg-[#079B68] text-white shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="tx-title"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Title / Merchant
              </label>
              <input
                id="tx-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  type === 'income' ? 'e.g. Monthly Salary' : 'e.g. Trader Joe’s Market'
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none focus:ring-2 focus:ring-[#079B68]/20"
              />
            </div>

            <div>
              <label
                htmlFor="tx-amount"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Amount
              </label>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none focus:ring-2 focus:ring-[#079B68]/20"
              />
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none focus:ring-2 focus:ring-[#079B68]/20"
              />
            </div>

            <div>
              <label
                htmlFor="tx-category"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Category
              </label>
              <select
                id="tx-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none focus:ring-2 focus:ring-[#079B68]/20"
              >
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tx-account"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Account
              </label>
              <select
                id="tx-account"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none focus:ring-2 focus:ring-[#079B68]/20"
              >
                {ACCOUNTS.map((acc) => (
                  <option key={acc} value={acc}>
                    {acc}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="tx-notes"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Notes (optional)
              </label>
              <input
                id="tx-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add receipt note or memo"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none focus:ring-2 focus:ring-[#079B68]/20"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeTransactionModal}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#079B68] px-4 py-2 text-sm font-medium text-white hover:bg-[#068257] transition-colors"
            >
              {editingTransaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TransactionModal;
