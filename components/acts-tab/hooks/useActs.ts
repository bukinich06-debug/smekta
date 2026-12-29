'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { ActStatus } from '@prisma/client';
import type { IProjectActs, IAct } from '@/domain/acts';
import type { IFile } from '@/domain/files';
import { apiFetch } from '@/components/shared/api';
import { parseInputDate } from '../helpers/formatDate';
import type { IActFormValues } from '../ui/actForm';
import { useBudgetRefetch } from '@/components/client-card/context/budgetRefetchContext';

export const useActs = (projectId: number) => {
  const router = useRouter();
  const { refetch: refetchBudget } = useBudgetRefetch();
  const [data, setData] = useState<IProjectActs | null>(null);
  const [attachments, setAttachments] = useState<IFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAct, setEditingAct] = useState<IAct | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [acts, files] = await Promise.all([
        apiFetch<IProjectActs>(`/api/projects/${projectId}/acts`),
        apiFetch<IFile[]>(`/api/projects/${projectId}/acts/files`),
      ]);
      setData(acts);
      setAttachments(files);
    } catch (err) {
      console.error('Ошибка при загрузке актов:', err);
      setError('Не удалось загрузить акты');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [acts, files] = await Promise.all([
          apiFetch<IProjectActs>(`/api/projects/${projectId}/acts`),
          apiFetch<IFile[]>(`/api/projects/${projectId}/acts/files`),
        ]);
        if (!cancelled) {
          setData(acts);
          setAttachments(files);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Ошибка при загрузке актов:', err);
          setError('Не удалось загрузить акты');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const reloadSilently = useCallback(async () => {
    try {
      const [acts, files] = await Promise.all([
        apiFetch<IProjectActs>(`/api/projects/${projectId}/acts`),
        apiFetch<IFile[]>(`/api/projects/${projectId}/acts/files`),
      ]);
      setData(acts);
      setAttachments(files);
    } catch (err) {
      console.error('Ошибка при обновлении актов:', err);
    }
  }, [projectId]);

  const runAction = async (fn: () => Promise<{ ok: boolean; error?: string }>, successMsg: string) => {
    setActionLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await fn();

      if (!result.ok) {
        setError(result.error || 'Ошибка операции');
        return;
      }

      setSuccess(successMsg);
      await reloadSilently();
      refetchBudget();
    } finally {
      setActionLoading(false);
    }
  };

  const formToInput = (values: IActFormValues) => {
    const date = parseInputDate(values.date);
    if (!date) return null;

    return {
      number: values.number,
      date,
      stage: values.stage || undefined,
      comment: values.comment || undefined,
      estimateItemIds: values.estimateItemIds,
    };
  };

  const submitCreate = async (values: IActFormValues) => {
    const parsed = formToInput(values);
    if (!parsed) {
      setError('Укажите корректную дату');
      return;
    }

    await runAction(async () => {
      try {
        await apiFetch<{ act: IAct }>(`/api/projects/${projectId}/acts`, {
          method: 'POST',
          body: JSON.stringify(parsed),
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Ошибка создания' };
      }
    }, 'Акт создан');
    setShowCreateForm(false);
  };

  const submitUpdate = async (values: IActFormValues) => {
    if (!editingAct) return;

    const parsed = formToInput(values);
    if (!parsed) {
      setError('Укажите корректную дату');
      return;
    }

    await runAction(async () => {
      try {
        await apiFetch<{ act: IAct }>(`/api/projects/${projectId}/acts/${editingAct.id}`, {
          method: 'PATCH',
          body: JSON.stringify(parsed),
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Ошибка обновления' };
      }
    }, 'Акт обновлён');
    setEditingAct(null);
  };

  const removeAct = async (id: number) => {
    await runAction(async () => {
      try {
        await apiFetch(`/api/projects/${projectId}/acts/${id}`, { method: 'DELETE' });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Ошибка удаления' };
      }
    }, 'Акт удалён');
  };

  const changeStatus = async (id: number, status: ActStatus) => {
    await runAction(async () => {
      try {
        await apiFetch<{ act: IAct }>(`/api/projects/${projectId}/acts/${id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Ошибка смены статуса' };
      }
    }, 'Статус акта изменён');
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  return {
    data,
    attachments,
    loading,
    actionLoading,
    error,
    success,
    showCreateForm,
    setShowCreateForm,
    editingAct,
    setEditingAct,
    submitCreate,
    submitUpdate,
    removeAct,
    changeStatus,
    clearMessages,
    reloadSilently,
  };
};
