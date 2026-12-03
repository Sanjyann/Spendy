import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import CategoryIcon, { AVAILABLE_CATEGORY_ICONS } from '../components/CategoryIcon';
import ConfirmationDialog from '../components/ConfirmationDialog';
import EmptyState from '../components/EmptyState';

const COLOR_SWATCHES = [
  '#079B68',
  '#0EA5E9',
  '#6366F1',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
  '#334155',
];

export function Categories() {
  const {
    categories,
    transactions,
    user,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useFinance();

  const [typeFilter, setTypeFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState(COLOR_SWATCHES[0]);
  const [icon, setIcon] = useState('Tag');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [catToDelete, setCatToDelete] = useState(null);

  const categoryStats = useMemo(() => {
    const map = {};
    transactions.forEach((tx) => {
      if (!map[tx.categoryId]) map[tx.categoryId] = { count: 0, total: 0 };
      map[tx.categoryId].count += 1;
      map[tx.categoryId].total += Number(tx.amount) || 0;
    });
    return map;
  }, [transactions]);

  const visibleCategories = useMemo(
    () =>
      categories.filter((cat) =>
        typeFilter === 'all' ? true : cat.type === typeFilter
      ),
    [categories, typeFilter]
  );

  const openCreateModal = () => {
    setEditingCat(null);
    setName('');
    setType('expense');
    setColor(COLOR_SWATCHES[0]);
    setIcon('Tag');
    setDescription('');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setIcon(cat.icon);
    setDescription(cat.description || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    const payload = {
      name: name.trim(),
      type,
      color,
      icon,
      description: description.trim(),
    };
    if (editingCat) {
      updateCategory(editingCat.id, payload);
    } else {
      addCategory(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Categories
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Organize income streams and expense buckets across your ledger.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg bg-slate-200/60 dark:bg-slate-800 p-0.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'income', label: 'Income' },
              { id: 'expense', label: 'Expenses' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  typeFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#079B68] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#068257] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus size={14} />
            <span>New Category</span>
          </button>
        </div>
      </div>

      {visibleCategories.length === 0 ? (
        <EmptyState
          title="No categories in this filter"
          description="Create a new income or expense category to organize your transactions."
          actionLabel="Create Category"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleCategories.map((cat) => {
            const stats = categoryStats[cat.id] || { count: 0, total: 0 };
            return (
              <div
                key={cat.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `${cat.color}18`,
                        color: cat.color,
                      }}
                    >
                      <CategoryIcon name={cat.icon} size={18} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                        {cat.type} category
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(cat)}
                      aria-label={`Edit ${cat.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatToDelete(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {cat.description && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {cat.description}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-xs tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">
                    {stats.count} transaction{stats.count === 1 ? '' : 's'}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatCurrency(stats.total, user.currency)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Category Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3
                id="cat-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {editingCat ? 'Edit Category' : 'Create Category'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close category modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="cat-name"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Category Name
                </label>
                <input
                  id="cat-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Travel & Flights"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Type
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                  {['expense', 'income'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setType(opt)}
                      className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                        type === opt
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Accent Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setColor(swatch)}
                      aria-label={`Select color ${swatch}`}
                      className={`h-7 w-7 rounded-lg transition-transform ${
                        color === swatch
                          ? 'ring-2 ring-offset-2 ring-[#079B68] scale-105'
                          : ''
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Icon
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_CATEGORY_ICONS.map((iconKey) => (
                    <button
                      key={iconKey}
                      type="button"
                      onClick={() => setIcon(iconKey)}
                      aria-label={`Select icon ${iconKey}`}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                        icon === iconKey
                          ? 'border-[#079B68] bg-[#079B68]/10 text-[#079B68]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CategoryIcon name={iconKey} size={16} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="cat-desc"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Description
                </label>
                <input
                  id="cat-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional short note"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {error}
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(catToDelete)}
        title="Delete category"
        message={`Delete the "${catToDelete?.name}" category? Existing transactions will remain in your ledger.`}
        confirmLabel="Delete"
        onCancel={() => setCatToDelete(null)}
        onConfirm={() => {
          if (catToDelete) deleteCategory(catToDelete.id);
          setCatToDelete(null);
        }}
      />
    </div>
  );
}

export default Categories;
