'use client';

import { use } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useExpenseContext } from '@/components/ExpenseProvider';
import { ExpenseForm } from '@/components/ExpenseForm';
import { ExpenseFormData } from '@/types';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditExpensePage({ params }: Props) {
  const { id } = use(params);
  const { getExpenseById, updateExpense, isLoaded } = useExpenseContext();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  const expense = getExpenseById(id);
  if (!expense) return notFound();

  function handleSubmit(data: ExpenseFormData) {
    updateExpense(id, data);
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
          <h1 className="text-2xl font-bold text-gray-900">Edit Expense</h1>
          <p className="text-sm text-gray-500 truncate max-w-xs">{expense.description}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ExpenseForm initialData={expense} onSubmit={handleSubmit} isEditing />
      </div>
    </div>
  );
}
