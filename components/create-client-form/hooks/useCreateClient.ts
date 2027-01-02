'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/components/shared/api';
import type { IClientWithProject } from '@/domain/clients';
import type { ProjectStatus } from '@prisma/client';
import { isValidProjectCurrency, type TProjectCurrency } from '@/lib/currency';

interface ICreateClientFormState {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  projectName: string;
  projectStatus: ProjectStatus;
  currency: TProjectCurrency | '';
  startDate: Date | null;
}

export const useCreateClient = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<ICreateClientFormState>({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    projectName: '',
    projectStatus: 'PLANNING',
    currency: '',
    startDate: null,
  });

  const updateField = <K extends keyof ICreateClientFormState>(
    field: K,
    value: ICreateClientFormState[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const submit = async () => {
    if (!isValidProjectCurrency(formData.currency)) {
      setError('Выберите валюту проекта');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await apiFetch<{ client: IClientWithProject }>('/api/clients', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          currency: formData.currency,
        }),
      });

      router.push(`/admin/clients/${result.client.id}?tab=estimate`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Неизвестная ошибка');
      setLoading(false);
    }
  };

  return { formData, updateField, submit, loading, error };
};
