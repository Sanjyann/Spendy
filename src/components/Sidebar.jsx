import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  CreditCard,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Settings,
  Target,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import SpendyLogo from './SpendyLogo';

const PRIMARY_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/spending', label: 'Spending', icon: CreditCard },
  { to: '/budgets', label: 'Budgets', icon: Target },
  { to: '/savings-goals', label: 'Savings Goals', icon: PiggyBank },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
];

const SECONDARY_NAV = [
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ isMobileOpen, onCloseMobile }) {
  const { user, demoSignOut } = useFinance();
  const navigate = useNavigate();
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const handleSignOut = () => {
    demoSignOut();
    if (onCloseMobile) onCloseMobile();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#079B68]/10 text-[#079B68] font-semibold'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
    }`;

  const renderSidebarBody = (isDrawer = false) => (
    <div className="flex h-full flex-col bg-white dark:bg-[#111821] border-r border-slate-200 dark:border-slate-800">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
        <NavLink to="/" onClick={isDrawer ? onCloseMobile : undefined}>
          <SpendyLogo variant="compact" />
        </NavLink>
        {isDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto spendy-scroll px-3 py-4 space-y-1" aria-label="Main navigation">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={isDrawer ? onCloseMobile : undefined}
              className={navLinkClass}
            >
              <Icon size={17} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}

        <div className="my-3 border-t border-slate-100 dark:border-slate-800/80" />

        {SECONDARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={isDrawer ? onCloseMobile : undefined}
              className={navLinkClass}
            >
              <Icon size={17} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={() => setIsSupportOpen(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
        >
          <HelpCircle size={17} className="shrink-0" />
          <span>Support</span>
        </button>
      </nav>

      {/* User profile footer */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-3.5 shrink-0">
        <div className="flex items-center justify-between gap-2.5 rounded-lg p-1.5">
          <button
            type="button"
            onClick={() => {
              navigate('/settings');
              if (isDrawer && onCloseMobile) onCloseMobile();
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left rounded-md hover:opacity-90 transition-opacity"
          >
            <img
              src={user.avatar}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200 dark:border-slate-700 bg-slate-100"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user.name}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user.role}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out to login screen"
            aria-label="Sign out"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent left sidebar */}
      <aside className="hidden lg:block w-[236px] shrink-0 h-screen sticky top-0">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile / Tablet drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-[264px] max-w-[82vw] h-full">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* Support Dialog */}
      {isSupportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-dialog-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="support-dialog-title"
                  className="text-base font-semibold text-slate-900 dark:text-slate-100"
                >
                  Spendy Help & Support
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Personal Finance, Simplified.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportOpen(false)}
                aria-label="Close support dialog"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p className="leading-relaxed">
                This frontend preview uses illustrative local demo data so you can add transactions, test monthly budgets, update savings goals, and explore financial reports.
              </p>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 space-y-1.5 text-xs">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  Quick tips
                </p>
                <p>· Use "New Transaction" in the top bar to log income or expenses.</p>
                <p>· Query your activity panel using keywords like "budget" or "groceries".</p>
                <p>· Switch currencies or light/dark theme inside Settings.</p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setIsSupportOpen(false)}
                className="rounded-lg bg-[#079B68] px-4 py-2 text-sm font-medium text-white hover:bg-[#068257] transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
