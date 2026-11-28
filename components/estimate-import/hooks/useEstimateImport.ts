import { useState } from 'react';
import { apiFetch, ApiError } from '@/components/shared/api';
import type {
  ISheetInfo,
  IEstimateImportPreview,
  IEstimateImportPreviewSection,
  IEstimateImportPreviewItem,
  IEstimateImportCommitInput,
} from '@/domain/estimate-import';

interface IUseEstimateImportResult {
  loading: boolean;
  error: string | null;
  sheets: ISheetInfo[] | null;
  defaultSheet: string | null;
  preview: IEstimateImportPreview | null;
  loadSheets: (file: File) => Promise<void>;
  parseFile: (file: File, sheetName: string) => Promise<void>;
  commitImport: (sections: IEstimateImportPreviewSection[]) => Promise<boolean>;
  clearError: () => void;
}

export const useEstimateImport = (projectId: number): IUseEstimateImportResult => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sheets, setSheets] = useState<ISheetInfo[] | null>(null);
  const [defaultSheet, setDefaultSheet] = useState<string | null>(null);
  const [preview, setPreview] = useState<IEstimateImportPreview | null>(null);

  const clearError = () => setError(null);

  const loadSheets = async (file: File) => {
    setLoading(true);
    setError(null);
    setSheets(null);
    setDefaultSheet(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const result = await apiFetch<{ sheets: ISheetInfo[]; defaultSheet: string | null }>(
        `/api/projects/${projectId}/estimate/import/sheets`,
        {
          method: 'POST',
          body: formData as unknown as string,
          headers: {},
        }
      );

      setSheets(result.sheets);
      setDefaultSheet(result.defaultSheet);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Ошибка при загрузке файла');
      }
    } finally {
      setLoading(false);
    }
  };

  const parseFile = async (file: File, sheetName: string) => {
    setLoading(true);
    setError(null);
    setPreview(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sheetName', sheetName);

      const result = await apiFetch<IEstimateImportPreview>(
        `/api/projects/${projectId}/estimate/import/parse`,
        {
          method: 'POST',
          body: formData as unknown as string,
          headers: {},
        }
      );

      setPreview(result);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Ошибка при разборе файла');
      }
    } finally {
      setLoading(false);
    }
  };

  const commitImport = async (sections: IEstimateImportPreviewSection[]): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const commitSections = sections
        .map((section) => ({
          name: section.name,
          items: section.items
            .filter((item: IEstimateImportPreviewItem) => item.checked)
            .map((item: IEstimateImportPreviewItem) => ({
              name: item.name,
              unit: item.unit,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              comment: item.comment,
            })),
        }))
        .filter((section) => section.items.length > 0);

      if (commitSections.length === 0) {
        setError('Нет выбранных позиций для сохранения');
        return false;
      }

      const input: IEstimateImportCommitInput = {
        sections: commitSections,
      };

      await apiFetch(`/api/projects/${projectId}/estimate/import/commit`, {
        method: 'POST',
        body: JSON.stringify(input),
      });

      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Ошибка при сохранении сметы');
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    sheets,
    defaultSheet,
    preview,
    loadSheets,
    parseFile,
    commitImport,
    clearError,
  };
};
