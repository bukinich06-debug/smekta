'use client';

import { useCallback, useEffect, useState } from 'react';
import type { IFile } from '@/domain/files';
import { apiFetch } from '@/components/shared/api';
import { messageForUploadStatus, prepareFileForUpload } from '@/components/shared/files/compressImage';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

interface IUseTzAttachmentsParams {
  projectId: number;
  readOnly?: boolean;
}

export const useTzAttachments = ({ projectId, readOnly }: IUseTzAttachmentsParams) => {
  const [files, setFiles] = useState<IFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiFetch<IFile[]>(`/api/projects/${projectId}/files/tz`);
      setFiles(list);
    } catch (err) {
      console.error('Ошибка загрузки вложений ТЗ:', err);
      setError('Не удалось загрузить вложения');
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
        const list = await apiFetch<IFile[]>(`/api/projects/${projectId}/files/tz`);
        if (!cancelled) setFiles(list);
      } catch (err) {
        if (!cancelled) {
          console.error('Ошибка загрузки вложений ТЗ:', err);
          setError('Не удалось загрузить вложения');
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

  const upload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const file = fileList[0];
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Файл слишком большой (максимум 10 МБ)');
      return;
    }

    setUploading(true);
    setError(null);

    let prepared: File;
    try {
      prepared = await prepareFileForUpload(file);
    } catch (err) {
      setUploading(false);
      setError(err instanceof Error ? err.message : 'Файл слишком большой для загрузки');
      return;
    }

    const formData = new FormData();
    formData.set('file', prepared);

    try {
      const res = await fetch(`/api/projects/${projectId}/files/tz`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        let errorMessage = messageForUploadStatus(res.status, 'Не удалось загрузить файл');
        try {
          const errorData = await res.json();
          if (errorData.error) errorMessage = errorData.error;
        } catch {
          // non-JSON body (e.g. Vercel 413)
        }
        throw new Error(errorMessage);
      }
    } catch (err) {
      setUploading(false);
      setError(err instanceof Error ? err.message : 'Не удалось загрузить файл');
      return;
    }

    setUploading(false);

    await load();
  };

  const remove = async (fileId: number) => {
    setError(null);
    setDeletingId(fileId);
    try {
      await apiFetch(`/api/projects/${projectId}/files/tz/${fileId}`, {
        method: 'DELETE',
      });
      await load();
    } catch (err) {
      setError('Не удалось удалить файл');
    } finally {
      setDeletingId(null);
    }
  };

  return {
    files,
    loading,
    uploading,
    deletingId,
    error,
    upload,
    remove,
    readOnly: Boolean(readOnly),
  };
};
