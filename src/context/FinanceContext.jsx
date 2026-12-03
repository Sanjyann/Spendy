import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_BUDGETS,
  DEMO_CATEGORIES,
  DEMO_HISTORICAL_MONTHLY_SERIES,
  DEMO_NOTIFICATIONS,
  DEMO_SAVINGS_GOALS,
  DEMO_STARTING_BALANCE,
  DEMO_TRANSACTIONS,
  DEMO_USER,
} from '../data/mockFinanceData';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const [user, setUser] = useState(DEMO_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('spendy_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [transactions, setTransactions] = useState(DEMO_TRANSACTIONS);
  const [budgets, setBudgets] = useState(DEMO_BUDGETS);
  const [savingsGoals, setSavingsGoals] = useState(DEMO_SAVINGS_GOALS);
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);

  const [notificationPrefs, setNotificationPrefs] = useState({
    budgetAlerts: true,
    savingsMilestones: true,
    monthlyDigest: true,
    largeTransactions: false,
  });

  // Global modal & panel states
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('spendy_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Category lookup map
  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((cat) => {
      map[cat.id] = cat;
    });
    return map;
  }, [categories]);

  // Derived totals across all transactions + selected month
  const summary = useMemo(() => {
    let totalNetDelta = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        totalNetDelta += amt;
        if (tx.date.startsWith(selectedMonth)) {
          monthlyIncome += amt;
        }
      } else {
        totalNetDelta -= amt;
        if (tx.date.startsWith(selectedMonth)) {
          monthlyExpenses += amt;
        }
      }
    });

    const totalBalance = DEMO_STARTING_BALANCE + totalNetDelta;
    const monthlySavings = monthlyIncome - monthlyExpenses;
    const savingsRate =
      monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;

    return {
      totalBalance,
      monthlyIncome,
      monthlyExpenses,
      monthlySavings,
      savingsRate,
    };
  }, [transactions, selectedMonth]);

  // Enriched budgets with spent & remaining computed live from transactions
  const enrichedBudgets = useMemo(() => {
    return budgets.map((bud) => {
      const category = categoryMap[bud.categoryId];
      const spent = transactions
        .filter(
          (tx) =>
            tx.type === 'expense' &&
            tx.categoryId === bud.categoryId &&
            tx.date.startsWith(bud.month)
        )
        .reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);

      const remaining = bud.limit - spent;
      const percentUsed = bud.limit > 0 ? Math.round((spent / bud.limit) * 100) : 0;
      const status =
        percentUsed >= 100
          ? 'exceeded'
          : percentUsed >= (bud.alertThreshold || 80)
          ? 'warning'
          : 'healthy';

      return {
        ...bud,
        categoryName: category?.name || 'Uncategorized',
        categoryColor: category?.color || '#079B68',
        categoryIcon: category?.icon || 'Tag',
        spent,
        remaining,
        percentUsed,
        status,
      };
    });
  }, [budgets, transactions, categoryMap]);

  // Monthly cashflow & balance series combining baseline historical months + live Oct/Nov/Dec transactions
  const monthlySeries = useMemo(() => {
    const activeMonths = [
      { monthKey: '2026-10', label: 'Oct' },
      { monthKey: '2026-11', label: 'Nov' },
      { monthKey: '2026-12', label: 'Dec' },
    ];

    let runningBalance =
      DEMO_HISTORICAL_MONTHLY_SERIES[DEMO_HISTORICAL_MONTHLY_SERIES.length - 1].balance;

    const computed = activeMonths.map((m) => {
      const monthTx = transactions.filter((tx) => tx.date.startsWith(m.monthKey));
      const income = monthTx
        .filter((tx) => tx.type === 'income')
        .reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);
      const expenses = monthTx
        .filter((tx) => tx.type === 'expense')
        .reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);
      runningBalance += income - expenses;
      return {
        monthKey: m.monthKey,
        label: m.label,
        income,
        expenses,
        savings: income - expenses,
        balance: runningBalance,
      };
    });

    return [
      ...DEMO_HISTORICAL_MONTHLY_SERIES.map((item) => ({
        ...item,
        savings: item.income - item.expenses,
      })),
      ...computed,
    ];
  }, [transactions]);

  // Category-wise spending breakdown for selectedMonth
  const categorySpending = useMemo(() => {
    const totals = {};
    transactions
      .filter((tx) => tx.type === 'expense' && tx.date.startsWith(selectedMonth))
      .forEach((tx) => {
        totals[tx.categoryId] = (totals[tx.categoryId] || 0) + (Number(tx.amount) || 0);
      });

    const totalExpense = Object.values(totals).reduce((a, b) => a + b, 0);

    return Object.entries(totals)
      .map(([catId, amount]) => {
        const cat = categoryMap[catId];
        return {
          categoryId: catId,
          name: cat?.name || 'Other',
          color: cat?.color || '#64748B',
          amount,
          share: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [transactions, selectedMonth, categoryMap]);

  // Unified activity feed combining recent transactions & notifications
  const activityFeedItems = useMemo(() => {
    const txEvents = transactions.slice(0, 8).map((tx) => {
      const cat = categoryMap[tx.categoryId];
      return {
        id: `feed-${tx.id}`,
        kind: 'transaction',
        title: tx.title,
        subtitle: `${cat?.name || 'General'} · ${tx.account || 'Checking'}`,
        amount: tx.amount,
        txType: tx.type,
        date: tx.date,
        timestamp: `${tx.date}T12:00:00Z`,
        statusLabel: tx.type === 'income' ? 'Income' : 'Expense',
      };
    });

    const alertEvents = notifications.map((notif) => ({
      id: `feed-${notif.id}`,
      kind: notif.type,
      title: notif.title,
      subtitle: notif.message,
      timestamp: notif.timestamp,
      read: notif.read,
      statusLabel: notif.category,
    }));

    return [...alertEvents, ...txEvents].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [transactions, notifications, categoryMap]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Actions
  const openNewTransactionModal = () => {
    setEditingTransaction(null);
    setIsTransactionModalOpen(true);
  };

  const openEditTransactionModal = (tx) => {
    setEditingTransaction(tx);
    setIsTransactionModalOpen(true);
  };

  const closeTransactionModal = () => {
    setEditingTransaction(null);
    setIsTransactionModalOpen(false);
  };

  const saveTransaction = (payload) => {
    const cleanAmount = Number(payload.amount);
    if (editingTransaction) {
      setTransactions((prev) =>
        prev.map((item) =>
          item.id === editingTransaction.id
            ? { ...item, ...payload, amount: cleanAmount }
            : item
        )
      );
    } else {
      const newTx = {
        id: `tx-${Date.now()}`,
        account: payload.account || 'Checking ••4821',
        ...payload,
        amount: cleanAmount,
      };
      setTransactions((prev) => [newTx, ...prev]);

      // Create an automatic demo activity notification for new expense/income
      const cat = categoryMap[payload.categoryId];
      const newNotif = {
        id: `notif-${Date.now()}`,
        type: payload.type === 'expense' ? 'monthly_spending' : 'transaction',
        title:
          payload.type === 'income'
            ? `Income recorded: ${payload.title}`
            : `Expense logged: ${payload.title}`,
        message: `${payload.type === 'income' ? '+' : '-'}$${cleanAmount.toFixed(2)} under ${
          cat?.name || 'General'
        }.`,
        timestamp: new Date().toISOString(),
        read: false,
        category: 'Transactions',
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }
    closeTransactionModal();
  };

  const deleteTransaction = (txId) => {
    setTransactions((prev) => prev.filter((item) => item.id !== txId));
  };

  const addCategory = (payload) => {
    const newCat = {
      id: `cat-${Date.now()}`,
      ...payload,
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const updateCategory = (id, payload) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...payload } : c)));
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const saveBudget = (payload) => {
    setBudgets((prev) => {
      const exists = prev.find(
        (b) => b.categoryId === payload.categoryId && b.month === payload.month
      );
      if (exists) {
        return prev.map((b) =>
          b.id === exists.id ? { ...b, limit: Number(payload.limit) } : b
        );
      }
      return [
        ...prev,
        {
          id: `bud-${Date.now()}`,
          categoryId: payload.categoryId,
          limit: Number(payload.limit),
          month: payload.month || selectedMonth,
          alertThreshold: Number(payload.alertThreshold) || 80,
        },
      ];
    });
  };

  const deleteBudget = (budgetId) => {
    setBudgets((prev) => prev.filter((b) => b.id !== budgetId));
  };

  const addSavingsGoal = (payload) => {
    const newGoal = {
      id: `goal-${Date.now()}`,
      title: payload.title,
      targetAmount: Number(payload.targetAmount),
      currentAmount: Number(payload.currentAmount) || 0,
      targetDate: payload.targetDate,
      monthlyContribution: Number(payload.monthlyContribution) || 100,
      category: payload.category || 'Savings',
    };
    setSavingsGoals((prev) => [...prev, newGoal]);
  };

  const contributeToGoal = (goalId, amount) => {
    const addAmount = Number(amount) || 0;
    if (addAmount <= 0) return;

    let updatedTitle = '';
    let newPercent = 0;

    setSavingsGoals((prev) =>
      prev.map((goal) => {
        if (goal.id !== goalId) return goal;
        const nextAmount = Math.min(goal.targetAmount, goal.currentAmount + addAmount);
        updatedTitle = goal.title;
        newPercent = Math.round((nextAmount / goal.targetAmount) * 100);
        return { ...goal, currentAmount: nextAmount };
      })
    );

    if (updatedTitle) {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: 'savings_update',
          title: `${updatedTitle} updated (${newPercent}%)`,
          message: `Added $${addAmount.toFixed(2)} contribution toward your goal.`,
          timestamp: new Date().toISOString(),
          read: false,
          category: 'Savings Goals',
        },
        ...prev,
      ]);
    }
  };

  const deleteSavingsGoal = (goalId) => {
    setSavingsGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  const markNotificationRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateUserProfile = (updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  const demoSignIn = ({ email, name }) => {
    if (name) {
      setUser((prev) => ({ ...prev, name, email: email || prev.email }));
    } else if (email) {
      setUser((prev) => ({ ...prev, email }));
    }
    setIsAuthenticated(true);
  };

  const demoSignOut = () => {
    setIsAuthenticated(false);
  };

  const triggerBriefLoadingPreview = () => {
    setIsLoadingDemo(true);
    setTimeout(() => {
      setIsLoadingDemo(false);
    }, 450);
  };

  const value = {
    user,
    isAuthenticated,
    theme,
    toggleTheme,
    setTheme,
    selectedMonth,
    setSelectedMonth,
    categories,
    categoryMap,
    transactions,
    budgets: enrichedBudgets,
    savingsGoals,
    notifications,
    unreadNotificationsCount,
    activityFeedItems,
    summary,
    monthlySeries,
    categorySpending,
    notificationPrefs,
    setNotificationPrefs,
    isTransactionModalOpen,
    editingTransaction,
    isNotificationPanelOpen,
    setIsNotificationPanelOpen,
    isLoadingDemo,
    triggerBriefLoadingPreview,
    openNewTransactionModal,
    openEditTransactionModal,
    closeTransactionModal,
    saveTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
    saveBudget,
    deleteBudget,
    addSavingsGoal,
    contributeToGoal,
    deleteSavingsGoal,
    markNotificationRead,
    markAllNotificationsRead,
    updateUserProfile,
    demoSignIn,
    demoSignOut,
  };

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used inside FinanceProvider');
  }
  return ctx;
}
