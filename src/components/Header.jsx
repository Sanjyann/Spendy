import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  PanelRightOpen,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  formatHeaderDate,
  formatMonthLabel,
  getDynamicGreeting,
} from '../utils/formatters';

const AVAILABLE_MONTHS = ['2026-12', '2026-11', '2026-10'];

export function Header({
  onOpenMobileNav,
  isFeedOpen,
  onToggleFeed,
  pageTitle,
}) {
  const {
    user,
    theme,
    toggleTheme,
    selectedMonth,
    setSelectedMonth,
    unreadNotificationsCount,
    setIsNotificationPanelOpen,
    openNewTransactionModal,
    demoSignOut,
  } = useFinance();

  const navigate = useNavigate();
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const firstName = user.name.split(' ')[0];
  const greeting = getDynamicGreeting();
  const currentDate = formatHeaderDate();

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsAvatarMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] px-4 sm:px-6 shrink-0">
      {/* Left: Mobile Drawer Trigger + Greeting & Date */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
            {pageTitle || `${greeting}, ${firstName}`}
          </h1>
          <p className="hidden sm:block truncate text-xs text-slate-500 dark:text-slate-400">
            {currentDate} · Demo workspace
          </p>
        </div>
      </div>

      {/* Right: Period Selector, Activity Toggle, New Transaction CTA, Notification Bell, Avatar */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Month Selector */}
        <div className="relative hidden md:flex items-center">
          <Calendar
            size={14}
            className="pointer-events-none absolute left-2.5 text-slate-400"
          />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Select reporting month"
            className="appearance-none rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 py-1.5 pl-8 pr-7 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 focus:border-[#079B68] focus:outline-none"
          >
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="pointer-events-none absolute right-2 text-slate-400"
          />
        </div>

        {/* Toggle Activity Feed (Tablet / Collapsible Desktop) */}
        <button
          type="button"
          onClick={onToggleFeed}
          title={isFeedOpen ? 'Hide activity feed' : 'Show activity feed'}
          aria-label={isFeedOpen ? 'Hide activity feed' : 'Show activity feed'}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <PanelRightOpen size={15} />
          <span className="hidden xl:inline">
            {isFeedOpen ? 'Hide Feed' : 'Show Feed'}
          </span>
        </button>

        {/* Primary Action: New Transaction */}
        <button
          type="button"
          onClick={openNewTransactionModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#079B68] px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#068257] transition-colors whitespace-nowrap shrink-0 shadow-xs"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">New Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>

        {/* Notification Bell */}
        <button
          type="button"
          onClick={() => setIsNotificationPanelOpen(true)}
          aria-label="Open notifications"
          className="relative rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <Bell size={17} />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#079B68] px-1 text-[10px] font-semibold text-white tabular-nums">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* User Avatar Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsAvatarMenuOpen((prev) => !prev)}
            aria-label="User account menu"
            aria-expanded={isAvatarMenuOpen}
            className="flex items-center gap-1.5 rounded-full p-0.5 hover:ring-2 hover:ring-[#079B68]/30 transition-all"
          >
            <img
              src={user.avatar}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 bg-slate-100"
            />
          </button>

          {isAvatarMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] py-1.5 shadow-lg z-50">
              <div className="border-b border-slate-100 dark:border-slate-800 px-4 py-2.5">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {user.name}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setIsAvatarMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAvatarMenuOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Settings size={15} />
                <span>Account Settings</span>
              </button>
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                type="button"
                onClick={() => {
                  setIsAvatarMenuOpen(false);
                  demoSignOut();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <LogOut size={15} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
