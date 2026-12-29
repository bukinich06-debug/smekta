'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiError } from '@/components/shared/api';

interface IUseInviteAcceptParams {
  token: string;
}

const isNetworkError = (err: unknown): boolean => {
  if (err instanceof TypeError) return true;
  if (!(err instanceof Error)) return false;
  return /Failed to fetch|NetworkError|network/i.test(err.message);
};

export const useInviteAccept = ({ token }: IUseInviteAcceptParams) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept = async () => {
    setLoading(true);
    setError(null);

    try {
      await apiFetch<{ success: boolean }>(`/api/invite/${token}/accept`, {
        method: 'POST',
      });

      router.push('/client');
    } catch (err) {
      if (isNetworkError(err)) {
        setError('Не удалось связаться с сервером. Попробуйте ещё раз');
      } else if (err instanceof ApiError || err instanceof Error) {
        setError(err.message || 'Не удалось подключиться к проекту');
      } else {
        setError('Не удалось подключиться к проекту');
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    accept,
  };
};
