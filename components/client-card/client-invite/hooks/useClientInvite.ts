'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/components/shared/api';

interface IUseClientInviteParams {
  clientId: number;
  initialToken?: string | null;
}

const toInviteUrl = (token: string) => `${window.location.origin}/invite/${token}`;

export const useClientInvite = ({ clientId, initialToken = null }: IUseClientInviteParams) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(
    initialToken ? `/invite/${initialToken}` : null
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!initialToken) return;
    setInviteUrl(toInviteUrl(initialToken));
  }, [initialToken]);

  const generate = async () => {
    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const result = await apiFetch<{ token: string }>(`/api/clients/${clientId}/invite`, {
        method: 'POST',
      });

      setInviteUrl(toInviteUrl(result.token));
    } catch (err: any) {
      setError(err.message || 'Не удалось сгенерировать ссылку');
      setInviteUrl(null);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!inviteUrl) return;

    const absolute = inviteUrl.startsWith('http')
      ? inviteUrl
      : `${window.location.origin}${inviteUrl}`;

    try {
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Не удалось скопировать');
    }
  };

  return {
    loading,
    error,
    inviteUrl,
    copied,
    generate,
    copyToClipboard,
  };
};
