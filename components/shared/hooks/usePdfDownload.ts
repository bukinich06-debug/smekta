'use client';

import { useState } from 'react';

const filenameFromHeader = (header: string | null, fallback: string): string => {
  if (!header) return fallback;

  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      // fall through
    }
  }

  const plainMatch = header.match(/filename="([^"]+)"/i) || header.match(/filename=([^;]+)/i);
  if (plainMatch?.[1]) return plainMatch[1].trim();

  return fallback;
};

const isNetworkError = (err: unknown): boolean => {
  if (!(err instanceof TypeError)) return false;
  const message = err.message.toLowerCase();
  return message.includes('failed to fetch') || message.includes('networkerror') || message.includes('load failed');
};

export const usePdfDownload = () => {
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const downloadPdf = async (key: string, url: string, fallbackName: string) => {
    setDownloadingKey(key);
    setError(null);
    setErrorKey(null);

    try {
      const response = await fetch(url, { method: 'GET', cache: 'no-store' });

      if (response.redirected) {
        const redirectedToLogin = /\/login(?:\?|$)/.test(new URL(response.url).pathname);
        throw new Error(
          redirectedToLogin
            ? 'Сессия истекла. Обновите страницу и войдите заново'
            : 'Не удалось сформировать PDF'
        );
      }

      if (!response.ok) {
        let message = 'Не удалось скачать PDF';
        try {
          const data = (await response.json()) as { error?: string };
          if (data.error) message = data.error;
        } catch {
          // keep default
        }
        throw new Error(message);
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/pdf')) {
        if (contentType.includes('text/html'))
          throw new Error('Сессия истекла. Обновите страницу и войдите заново');
        throw new Error('Не удалось сформировать PDF');
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const filename = filenameFromHeader(response.headers.get('Content-Disposition'), fallbackName);

      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (err) {
      setErrorKey(key);
      if (isNetworkError(err))
        setError('Не удалось связаться с сервером. Попробуйте ещё раз');
      else
        setError(err instanceof Error ? err.message : 'Не удалось скачать PDF');
    } finally {
      setDownloadingKey(null);
    }
  };

  const clearError = () => {
    setError(null);
    setErrorKey(null);
  };

  return {
    downloadingKey,
    isDownloading: (key: string) => downloadingKey === key,
    errorFor: (key: string) => (errorKey === key ? error : null),
    error,
    clearError,
    downloadPdf,
  };
};
