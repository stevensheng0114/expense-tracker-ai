'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Expense, Category, CATEGORIES, FilterState } from '@/types';
import { formatCurrency, formatDate, exportToCSV, getMonthStart, getTodayString } from '@/lib/utils';
import { CategoryBadge } from './CategoryBadge';

interface Props {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

export function ExpenseList({ expenses, onDelete }: Props) {
  const [filters, setFilters] = useState<FilterState>({
    startDate: '',
    endDate: '',
    category: '',
    search: '',
  });
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => {
        if (filters.startDate && e.date < filters.startDate) return false;
        if (filters.endDate && e.date > filters.endDate) return false;
        if (filters.category && e.category !== filters.category) return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          if (!e.description.toLowerCase().includes(q) && !e.category.toLowerCase().includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dir = sortDir === 'desc' ? -1 : 1;
        if (sortBy === 'amount') return dir * (a.amount - b.amount);
        return dir * a.date.localeCompare(b.date);
      });
  }, [expenses, filters, sortBy, sortDir]);

  const total = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);

  function updateFilter<K extends keyof FilterState>(key: K, value: FilterState[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters({ startDate: '', endDate: '', category: '', search: '' });
  }

  function toggleSort(field: 'date' | 'amount') {
    if (sortBy === field) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(field);
      setSortDir('desc');
    }
  }

  function handleDelete(id: string) {
    if (deleteConfirm === id) {
      onDelete(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  }

  const hasFilters = filters.startDate || filters.endDate || filters.category || filters.search;

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Filter & Search</h3>
          {hasFilters && (
            <button onClick={clearFilters} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
              Clear all
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search expenses..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <select
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value as Category | '')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="date"
            value={filters.startDate}
            max={filters.endDate || getTodayString()}
            onChange={(e) => updateFilter('startDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="From"
          />
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate}
            max={getTodayString()}
            onChange={(e) => updateFilter('endDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="To"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => { updateFilter('startDate', getMonthStart()); updateFilter('endDate', getTodayString()); }}
            className="text-xs px-3 py-1 border border-gray-300 rounded-full hover:border-indigo-400 hover:text-indigo-600 transition text-gray-600">
            This month
          </button>
          <button onClick={() => {
            const d = new Date(); d.setDate(d.getDate() - 7);
            const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            updateFilter('startDate', start); updateFilter('endDate', getTodayString());
          }}
            className="text-xs px-3 py-1 border border-gray-300 rounded-full hover:border-indigo-400 hover:text-indigo-600 transition text-gray-600">
            Last 7 days
          </button>
          <button onClick={() => {
            const d = new Date(); d.setDate(d.getDate() - 30);
            const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            updateFilter('startDate', start); updateFilter('endDate', getTodayString());
          }}
            className="text-xs px-3 py-1 border border-gray-300 rounded-full hover:border-indigo-400 hover:text-indigo-600 transition text-gray-600">
            Last 30 days
          </button>
        </div>
      </div>

      {/* Results header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">
            <span className="font-semibold text-gray-900">{filtered.length}</span> {filtered.length === 1 ? 'expense' : 'expenses'}
          </span>
          {filtered.length > 0 && (
            <span className="text-sm text-gray-600">
              · Total: <span className="font-semibold text-gray-900">{formatCurrency(total)}</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Sort:</span>
          <button
            onClick={() => toggleSort('date')}
            className={`text-xs px-2.5 py-1 rounded-full border transition ${sortBy === 'date' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-300 text-gray-600 hover:border-indigo-400'}`}
          >
            Date {sortBy === 'date' && (sortDir === 'desc' ? '↓' : '↑')}
          </button>
          <button
            onClick={() => toggleSort('amount')}
            className={`text-xs px-2.5 py-1 rounded-full border transition ${sortBy === 'amount' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-300 text-gray-600 hover:border-indigo-400'}`}
          >
            Amount {sortBy === 'amount' && (sortDir === 'desc' ? '↓' : '↑')}
          </button>
          {filtered.length > 0 && (
            <button
              onClick={() => exportToCSV(filtered)}
              className="text-xs px-2.5 py-1 rounded-full border border-gray-300 text-gray-600 hover:border-green-500 hover:text-green-600 transition flex items-center gap-1"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Expense items */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 py-16 text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">No expenses found</p>
          <p className="text-gray-400 text-sm mt-1">
            {hasFilters ? 'Try adjusting your filters' : 'Add your first expense to get started'}
          </p>
          {!hasFilters && (
            <Link href="/expenses/add" className="mt-4 inline-block px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition">
              Add Expense
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((expense) => (
            <div
              key={expense.id}
              className="bg-white rounded-xl border border-gray-200 px-4 py-3.5 flex items-center gap-4 hover:border-gray-300 transition group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium text-gray-900 truncate">{expense.description}</p>
                  <CategoryBadge category={expense.category} size="sm" />
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{formatDate(expense.date)}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-base font-semibold text-gray-900">{formatCurrency(expense.amount)}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                  <Link
                    href={`/expenses/${expense.id}/edit`}
                    className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
                    title="Edit"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </Link>
                  <button
                    onClick={() => handleDelete(expense.id)}
                    className={`p-1.5 rounded-md transition ${
                      deleteConfirm === expense.id
                        ? 'bg-red-100 text-red-600'
                        : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                    }`}
                    title={deleteConfirm === expense.id ? 'Click again to confirm' : 'Delete'}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
