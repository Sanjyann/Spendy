import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../utils/formatters';

function BalanceTooltip({ active, payload, label, currency }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 shadow-md text-xs">
      <p className="font-semibold text-slate-900 dark:text-slate-100">{label} 2026</p>
      <p className="mt-1 font-medium text-[#079B68] tabular-nums">
        Balance: {formatCurrency(item.value, currency)}
      </p>
    </div>
  );
}

function CategoryTooltip({ active, payload, currency }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 shadow-md text-xs">
      <p className="font-semibold text-slate-900 dark:text-slate-100">{data.name}</p>
      <p className="mt-1 text-slate-600 dark:text-slate-300 tabular-nums">
        {formatCurrency(data.amount, currency)} · {data.share}%
      </p>
    </div>
  );
}

export function BalanceTrendChart({ data, currency = 'USD', height = 240 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="spendyBalanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#079B68" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#079B68" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} opacity={0.6} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748B' }}
            dy={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#64748B' }}
            width={58}
            tickFormatter={(val) =>
              formatCurrency(val, currency, { maximumFractionDigits: 0 })
            }
          />
          <Tooltip content={<BalanceTooltip currency={currency} />} />
          <Area
            type="monotone"
            dataKey="balance"
            stroke="#079B68"
            strokeWidth={2.25}
            fillOpacity={1}
            fill="url(#spendyBalanceFill)"
            activeDot={{ r: 5, fill: '#079B68', stroke: '#FFFFFF', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategorySpendingChart({
  data,
  currency = 'USD',
  height = 240,
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-xs text-slate-400">
        No expense data available for this month.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
      <div className="sm:col-span-6" style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={86}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.categoryId} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CategoryTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="sm:col-span-6 space-y-2.5">
        {data.slice(0, 6).map((item) => (
          <div key={item.categoryId} className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-xs"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                {item.name}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0 tabular-nums">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatCurrency(item.amount, currency, { maximumFractionDigits: 0 })}
              </span>
              <span className="text-slate-400 w-8 text-right">{item.share}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpendingChart(props) {
  if (props.variant === 'balance') {
    return <BalanceTrendChart {...props} />;
  }
  return <CategorySpendingChart {...props} />;
}

export default SpendingChart;
