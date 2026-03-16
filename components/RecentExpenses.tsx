'use client';

import Link from 'next/link';
import { Expense } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { CategoryBadge } from './CategoryBadge';

interface Props {
  expenses: Expense[];
}

export function RecentExpenses({ expenses }: Props) {
  const recent = expenses
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-700">Recent Expenses</h2>
        <Link href="/expenses" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
          View all
        </Link>
      </div>
      {recent.length === 0 ? (
        <div className="py-8 text-center text-gray-400 text-sm">
          No expenses yet.{' '}
          <Link href="/expenses/add" className="text-indigo-600 hover:underline">
            Add one
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {recent.map((e) => (
            <div key={e.id} className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium text-gray-900 truncate">{e.description}</p>
                  <CategoryBadge category={e.category} size="sm" />
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{formatDate(e.date)}</p>
              </div>
              <span className="text-base font-semibold text-gray-900 shrink-0">
                {formatCurrency(e.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
