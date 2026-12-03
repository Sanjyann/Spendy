import React, { useEffect } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  CheckCheck,
  PiggyBank,
  TrendingDown,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatRelativeTime } from '../utils/formatters';

function getNotificationIcon(type) {
  switch (type) {
    case 'budget_alert':
      return { Icon: AlertCircle, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400' };
    case 'savings_update':
      return { Icon: PiggyBank, color: 'text-[#079B68] bg-[#079B68]/10' };
    case 'monthly_spending':
      return { Icon: TrendingDown, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400' };
    default:
      return { Icon: ArrowUpRight, color: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300' };
  }
}

export function NotificationPanel({ isOpen, onClose }) {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useFinance();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/30 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-50 flex h-full w-full max-w-md flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] shadow-2xl"
        aria-label="Notifications"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Bell size={18} className="text-[#079B68]" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Notifications
            </h2>
            {unreadNotificationsCount > 0 && (
              <span className="text-xs font-medium text-[#079B68] tabular-nums">
                · {unreadNotificationsCount} unread
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {unreadNotificationsCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#079B68] hover:bg-[#079B68]/10 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCheck size={14} />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto spendy-scroll divide-y divide-slate-100 dark:divide-slate-800">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Bell size={28} className="text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                All caught up
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Budget alerts and savings updates will appear here.
              </p>
            </div>
          ) : (
            notifications.map((item) => {
              const { Icon, color } = getNotificationIcon(item.type);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markNotificationRead(item.id)}
                  className={`flex w-full items-start gap-3.5 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                    !item.read ? 'bg-[#079B68]/[0.03] dark:bg-[#079B68]/[0.06]' : ''
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}
                  >
                    <Icon size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm leading-snug ${
                          !item.read
                            ? 'font-semibold text-slate-900 dark:text-slate-100'
                            : 'font-medium text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {item.title}
                      </p>
                      {!item.read && (
                        <span className="text-[11px] font-medium text-[#079B68] shrink-0">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {item.message}
                    </p>
                    <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                      {item.category} · {formatRelativeTime(item.timestamp)}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}

export default NotificationPanel;
