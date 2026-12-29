'use client';

import { useState } from 'react';
import type { ISaldoLineExpense } from '@/domain/saldo';

interface IExpenseFormProps {
  loading: boolean;
  initial?: ISaldoLineExpense;
  submitLabel: string;
  onSubmit: (data: { date: Date; amount: number; comment: string }) => Promise<void>;
  onCancel: () => void;
}

const toInputDate = (date: Date | string): string => {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const ExpenseForm = ({ loading, initial, submitLabel, onSubmit, onCancel }: IExpenseFormProps) => {
  const [date, setDate] = useState(toInputDate(initial?.date ?? new Date()));
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [comment, setComment] = useState(initial?.comment ?? '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      date: new Date(date),
      amount: parseFloat(amount),
      comment,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="border border-gray-200 rounded-lg p-3 bg-gray-50 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Дата</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Сумма</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Комментарий</label>
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            placeholder="Необязательно"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Сохранение...' : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-3 py-1.5 border border-gray-300 text-sm rounded-md hover:bg-gray-100"
        >
          Отмена
        </button>
      </div>
    </form>
  );
};
