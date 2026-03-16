'use client';

import { useState, useEffect, useCallback } from 'react';
import { Expense, ExpenseFormData } from '@/types';
import { generateId, getTodayString } from '@/lib/utils';

const STORAGE_KEY = 'expense-tracker-data';

function loadExpenses(): Expense[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : seedData();
  } catch {
    return [];
  }
}

function saveExpenses(expenses: Expense[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

// Seed some sample data for a better first-run experience
function seedData(): Expense[] {
  const today = getTodayString();
  const [year, month] = today.split('-').map(Number);

  const makeDate = (daysAgo: number) => {
    const d = new Date(year, month - 1, parseInt(today.split('-')[2]) - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const samples: Omit<Expense, 'id' | 'createdAt'>[] = [
    { date: makeDate(0), amount: 12.5, category: 'Food', description: 'Lunch at cafe' },
    { date: makeDate(1), amount: 45.0, category: 'Transportation', description: 'Uber rides' },
    { date: makeDate(2), amount: 89.99, category: 'Shopping', description: 'New shoes' },
    { date: makeDate(3), amount: 15.0, category: 'Entertainment', description: 'Movie ticket' },
    { date: makeDate(5), amount: 120.0, category: 'Bills', description: 'Internet bill' },
    { date: makeDate(6), amount: 32.0, category: 'Food', description: 'Grocery store' },
    { date: makeDate(8), amount: 9.99, category: 'Entertainment', description: 'Streaming subscription' },
    { date: makeDate(10), amount: 55.0, category: 'Food', description: 'Dinner with friends' },
    { date: makeDate(12), amount: 200.0, category: 'Bills', description: 'Electric bill' },
    { date: makeDate(14), amount: 28.5, category: 'Transportation', description: 'Gas station' },
    { date: makeDate(18), amount: 75.0, category: 'Shopping', description: 'Clothing' },
    { date: makeDate(22), amount: 18.0, category: 'Food', description: 'Coffee shop' },
    { date: makeDate(30), amount: 350.0, category: 'Bills', description: 'Phone bill' },
    { date: makeDate(35), amount: 42.0, category: 'Entertainment', description: 'Concert tickets' },
    { date: makeDate(40), amount: 95.0, category: 'Food', description: 'Weekly groceries' },
  ];

  const expenses = samples.map((s) => ({
    ...s,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }));

  saveExpenses(expenses);
  return expenses;
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setIsLoaded(true);
  }, []);

  const addExpense = useCallback((data: ExpenseFormData): Expense => {
    const expense: Expense = {
      id: generateId(),
      date: data.date,
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => {
      const updated = [expense, ...prev];
      saveExpenses(updated);
      return updated;
    });
    return expense;
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData): void => {
    setExpenses((prev) => {
      const updated = prev.map((e) =>
        e.id === id
          ? {
              ...e,
              date: data.date,
              amount: parseFloat(data.amount),
              category: data.category,
              description: data.description.trim(),
            }
          : e
      );
      saveExpenses(updated);
      return updated;
    });
  }, []);

  const deleteExpense = useCallback((id: string): void => {
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      saveExpenses(updated);
      return updated;
    });
  }, []);

  const getExpenseById = useCallback(
    (id: string): Expense | undefined => {
      return expenses.find((e) => e.id === id);
    },
    [expenses]
  );

  return {
    expenses,
    isLoaded,
    addExpense,
    updateExpense,
    deleteExpense,
    getExpenseById,
  };
}
