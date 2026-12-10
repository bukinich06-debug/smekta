'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/components/shared/api';
import type { IProjectSaldo, ISaldoLineExpense } from '@/domain/saldo';

interface IExpenseFormData {
  date: Date;
  amount: number;
  comment: string;
}

export const useSaldoTab = (projectId: number) => {
  const [data, setData] = useState<IProjectSaldo | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());
  const [editingExpense, setEditingExpense] = useState<{
    key: string;
    expense: ISaldoLineExpense;
  } | null>(null);
  const [addingKey, setAddingKey] = useState<string | null>(null);

  const reload = async () => {
    const next = await apiFetch<IProjectSaldo>(`/api/projects/${projectId}/saldo`);
    setData(next);
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const next = await apiFetch<IProjectSaldo>(`/api/projects/${projectId}/saldo`);
        if (!cancelled) setData(next);
      } catch {
        if (!cancelled) setError('Не удалось загрузить сальдо');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const toggleExpanded = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const runAction = async (action: () => Promise<unknown>, okMessage: string) => {
    setActionLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await action();
      setSuccess(okMessage);
      setAddingKey(null);
      setEditingExpense(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка операции');
    } finally {
      setActionLoading(false);
    }
  };

  const createExpense = async (
    link: { estimateItemId?: number; extraWorkId?: number },
    form: IExpenseFormData
  ) => {
    await runAction(
      () =>
        apiFetch(`/api/projects/${projectId}/saldo/expenses`, {
          method: 'POST',
          body: JSON.stringify({
            ...link,
            date: form.date.toISOString(),
            amount: form.amount,
            comment: form.comment || null,
          }),
        }),
      'Трата добавлена'
    );
  };

  const updateExpense = async (expenseId: number, form: IExpenseFormData) => {
    await runAction(
      () =>
        apiFetch(`/api/projects/${projectId}/saldo/expenses/${expenseId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            date: form.date.toISOString(),
            amount: form.amount,
            comment: form.comment || null,
          }),
        }),
      'Трата обновлена'
    );
  };

  const removeExpense = async (expenseId: number) => {
    if (!window.confirm('Удалить трату?')) return;
    await runAction(
      () =>
        apiFetch(`/api/projects/${projectId}/saldo/expenses/${expenseId}`, {
          method: 'DELETE',
        }),
      'Трата удалена'
    );
  };

  return {
    data,
    loading,
    actionLoading,
    error,
    success,
    expandedKeys,
    editingExpense,
    addingKey,
    clearMessages,
    toggleExpanded,
    setAddingKey,
    setEditingExpense,
    createExpense,
    updateExpense,
    removeExpense,
  };
};
