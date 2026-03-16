'use client';

import { useMemo } from 'react';
import { Expense, CATEGORY_COLORS, Category } from '@/types';
import { formatCurrency, getMonthStart } from '@/lib/utils';

interface Props {
  expenses: Expense[];
}

export function SummaryCards({ expenses }: Props) {
  const stats = useMemo(() => {
    const total = expenses.reduce((s, e) => s + e.amount, 0);

    const monthStart = getMonthStart();
    const monthlyExpenses = expenses.filter((e) => e.date >= monthStart);
    const monthly = monthlyExpenses.reduce((s, e) => s + e.amount, 0);

    const categoryTotals: Record<string, number> = {};
    for (const e of expenses) {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    }
    const topCategory = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a)[0];

    const avgTransaction = expenses.length > 0 ? total / expenses.length : 0;

    return { total, monthly, topCategory, avgTransaction, count: expenses.length };
  }, [expenses]);

  const cards = [
    {
      label: 'Total Spending',
      value: formatCurrency(stats.total),
      sub: `${stats.count} transactions`,
      icon: <TotalIcon />,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'This Month',
      value: formatCurrency(stats.monthly),
      sub: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      icon: <CalendarIcon />,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Top Category',
      value: stats.topCategory ? stats.topCategory[0] : '—',
      sub: stats.topCategory ? formatCurrency(stats.topCategory[1]) : 'No data yet',
      icon: <TagIcon />,
      color: stats.topCategory
        ? `text-white`
        : 'bg-gray-50 text-gray-400',
      dotColor: stats.topCategory ? CATEGORY_COLORS[stats.topCategory[0] as Category] : undefined,
    },
    {
      label: 'Avg. Transaction',
      value: formatCurrency(stats.avgTransaction),
      sub: 'per expense',
      icon: <AvgIcon />,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{card.label}</p>
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                card.dotColor ? '' : card.color
              }`}
              style={card.dotColor ? { backgroundColor: `${card.dotColor}20`, color: card.dotColor } : undefined}
            >
              {card.icon}
            </div>
          </div>
          <p className="text-xl font-bold text-gray-900 truncate">{card.value}</p>
          <p className="text-xs text-gray-500 mt-0.5">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}

function TotalIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    </svg>
  );
}

function AvgIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}
