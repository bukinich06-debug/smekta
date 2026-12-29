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

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const filename = filenameFromHeader(response.headers.get('Content-Disposition'), fallbackName);

      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setErrorKey(key);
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
