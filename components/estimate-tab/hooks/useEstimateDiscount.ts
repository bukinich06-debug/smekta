'use client';

import { useState } from 'react';
import { apiFetch } from '@/components/shared/api';

export const useEstimateDiscount = (projectId: number) => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const saveDiscount = async (discountPercent: number | null) => {
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      await apiFetch(`/api/projects/${projectId}/estimate/discount`, {
        method: 'PATCH',
        body: JSON.stringify({ discountPercent }),
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err: any) {
      setError(err.message || 'Ошибка при сохранении скидки');
    } finally {
      setSaving(false);
    }
  };

  return {
    saving,
    error,
    success,
    saveDiscount,
  };
};
