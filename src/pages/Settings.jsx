import React, { useState } from 'react';
import { Check, Moon, Shield, Sun, User } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

const CURRENCIES = [
  { code: 'USD', label: 'USD ($) — US Dollar' },
  { code: 'EUR', label: 'EUR (€) — Euro' },
  { code: 'GBP', label: 'GBP (£) — British Pound' },
  { code: 'INR', label: 'INR (₹) — Indian Rupee' },
];

export function Settings() {
  const {
    user,
    theme,
    setTheme,
    notificationPrefs,
    setNotificationPrefs,
    updateUserProfile,
  } = useFinance();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currency, setCurrency] = useState(user.currency);
  const [incomeTarget, setIncomeTarget] = useState(String(user.monthlyIncomeTarget));
  const [profileSaved, setProfileSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim() || user.name,
      email: email.trim() || user.email,
      currency,
      monthlyIncomeTarget: Number(incomeTarget) || user.monthlyIncomeTarget,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setPasswordMessage({
        type: 'error',
        text: 'Please fill in both current and new password fields.',
      });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMessage({
        type: 'error',
        text: 'New password must be at least 8 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordMessage({
      type: 'success',
      text: 'Password updated in local demo session.',
    });
  };

  const togglePref = (key) => {
    setNotificationPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Account Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your profile, currency display, appearance theme, and alert preferences.
        </p>
      </div>

      {/* Profile & Currency Section */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#079B68]/10 text-[#079B68]">
            <User size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Profile & Display Preferences
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes apply immediately across dashboard figures.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="settings-currency"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Display Currency
            </label>
            <select
              id="settings-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-income-target"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Monthly Income Target
            </label>
            <input
              id="settings-income-target"
              type="number"
              min="0"
              value={incomeTarget}
              onChange={(e) => setIncomeTarget(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:border-[#079B68] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {profileSaved ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#079B68]">
              <Check size={14} />
              Profile preferences saved
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="rounded-lg bg-[#079B68] px-4 py-2 text-sm font-medium text-white hover:bg-[#068257] transition-colors"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Theme & Notifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Appearance
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select your preferred interface surface theme.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-xs font-semibold transition-colors ${
                theme === 'light'
                  ? 'border-[#079B68] bg-[#079B68]/10 text-[#079B68]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Sun size={16} />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-xs font-semibold transition-colors ${
                theme === 'dark'
                  ? 'border-[#079B68] bg-[#079B68]/10 text-[#079B68]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Moon size={16} />
              <span>Dark</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Notification Alerts
          </h3>
          {[
            { key: 'budgetAlerts', label: 'Monthly budget threshold alerts' },
            { key: 'savingsMilestones', label: 'Savings goal milestone updates' },
            { key: 'monthlyDigest', label: 'Monthly spending summary digest' },
            { key: 'largeTransactions', label: 'Large transaction reminders' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <span>{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(notificationPrefs[item.key])}
                onChange={() => togglePref(item.key)}
                className="h-4 w-4 rounded border-slate-300 text-[#079B68] focus:ring-[#079B68]"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Password Security */}
      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111821] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <Shield size={17} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Password & Security
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update your account credentials (local validation preview).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="pw-current"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Current Password
            </label>
            <input
              id="pw-current"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="pw-new"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              New Password
            </label>
            <input
              id="pw-new"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="pw-confirm"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Confirm Password
            </label>
            <input
              id="pw-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[#079B68] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          {passwordMessage.text ? (
            <p
              className={`text-xs font-medium ${
                passwordMessage.type === 'error'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-[#079B68]'
              }`}
            >
              {passwordMessage.text}
            </p>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;
