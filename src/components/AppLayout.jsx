import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PiggyBank,
  Target,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import Sidebar from './Sidebar';
import ActivityFeed from './ActivityFeed';
import Header from './Header';
import NotificationPanel from './NotificationPanel';
import TransactionModal from './TransactionModal';

const MOBILE_BOTTOM_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Ledger', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: Target },
  { to: '/savings-goals', label: 'Goals', icon: PiggyBank },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

export function AppLayout({ children, pageTitle }) {
  const { isNotificationPanelOpen, setIsNotificationPanelOpen } = useFinance();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isFeedOpenDesktop, setIsFeedOpenDesktop] = useState(true);
  const [isMobileFeedOpen, setIsMobileFeedOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F7F8FA] dark:bg-[#0B1117] text-slate-900 dark:text-slate-100">
      {/* Panel 1: Left Navigation Sidebar */}
      <Sidebar
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
      />

      {/* Panel 2: Middle Activity Feed (Three-panel desktop layout, collapsible on tablet/desktop) */}
      {isFeedOpenDesktop && (
        <div className="hidden lg:block w-[300px] xl:w-[328px] shrink-0 h-screen sticky top-0">
          <ActivityFeed onClose={() => setIsFeedOpenDesktop(false)} />
        </div>
      )}

      {/* Tablet/Mobile Slide-over Activity Feed Drawer */}
      {isMobileFeedOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setIsMobileFeedOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-50 w-full max-w-sm h-full">
            <ActivityFeed onClose={() => setIsMobileFeedOpen(false)} />
          </div>
        </div>
      )}

      {/* Panel 3: Main Financial Dashboard & Pages */}
      <div className="flex min-w-0 flex-1 flex-col pb-16 sm:pb-0">
        <Header
          pageTitle={pageTitle}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
          isFeedOpen={isFeedOpenDesktop}
          onToggleFeed={() => {
            if (window.innerWidth < 1024) {
              setIsMobileFeedOpen((prev) => !prev);
            } else {
              setIsFeedOpenDesktop((prev) => !prev);
            }
          }}
        />

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 max-w-[1380px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation (stays well under 15% mobile height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex h-14 items-center justify-around border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111821]/95 backdrop-blur-xs sm:hidden"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-[10.5px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#079B68]'
                    : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Global Overlays */}
      <NotificationPanel
        isOpen={isNotificationPanelOpen}
        onClose={() => setIsNotificationPanelOpen(false)}
      />
      <TransactionModal />
    </div>
  );
}

export default AppLayout;
