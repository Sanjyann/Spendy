import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FinanceProvider } from './context/FinanceContext';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Spending from './pages/Spending';
import Budgets from './pages/Budgets';
import SavingsGoals from './pages/SavingsGoals';
import Reports from './pages/Reports';
import Categories from './pages/Categories';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';

function WorkspaceRoute({ pageTitle, children }) {
  return <AppLayout pageTitle={pageTitle}>{children}</AppLayout>;
}

export default function App() {
  return (
    <FinanceProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <WorkspaceRoute>
                <Dashboard />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/transactions"
            element={
              <WorkspaceRoute pageTitle="Transactions">
                <Transactions />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/spending"
            element={
              <WorkspaceRoute pageTitle="Spending">
                <Spending />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/budgets"
            element={
              <WorkspaceRoute pageTitle="Budgets">
                <Budgets />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/savings-goals"
            element={
              <WorkspaceRoute pageTitle="Savings Goals">
                <SavingsGoals />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <WorkspaceRoute pageTitle="Reports">
                <Reports />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <WorkspaceRoute pageTitle="Categories">
                <Categories />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <WorkspaceRoute pageTitle="Settings">
                <Settings />
              </WorkspaceRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </FinanceProvider>
  );
}
