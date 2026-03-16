'use client';

import Link from 'next/link';
import { useExpenseContext } from '@/components/ExpenseProvider';
import { ExpenseForm } from '@/components/ExpenseForm';
import { ExpenseFormData } from '@/types';

export default function AddExpensePage() {
  const { addExpense } = useExpenseContext();

  function handleSubmit(data: ExpenseFormData) {
    addExpense(data);
  }

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/expenses"
          className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Expense</h1>
          <p className="text-sm text-gray-500">Record a new expense</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ExpenseForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
