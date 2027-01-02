'use client';

import { useEffect, useState } from 'react';
import type { IActLineItem, IActStatusHistoryItem } from '@/domain/acts';
import type { IFile } from '@/domain/files';
import { getActStatusLabel } from '@/domain/acts';
import type { ActStatus } from '@prisma/client';
import { apiFetch } from '@/components/shared/api';
import { formatDate } from '../helpers/formatDate';
import { useFormatMoney } from '@/components/shared/currency';
import { ActStatusBadge } from './actStatusBadge';
import { ActHistory } from './actHistory';
import { ActAttachments } from '../act-attachments';

interface IActRowData {
  id: number;
  projectId: number;
  number: string;
  date: Date;
  stage: string | null;
  status: ActStatus;
  comment: string | null;
  items: IActLineItem[];
  totalAmount: number;
}

interface IActRowProps {
  act: IActRowData;
  loading: boolean;
  readOnly?: boolean;
  downloadingPdf?: boolean;
  pdfError?: string | null;
  onDownloadPdf?: () => void;
  onClearPdfError?: () => void;
  onEdit: (act: IActRowData) => void;
  onDelete: (id: number) => void;
  onStatusChange: (id: number, status: ActStatus) => void;
  allFiles: IFile[];
  onReloadFiles: () => Promise<void>;
  filesLoading?: boolean;
}

export const ActRow = ({
  act,
  loading,
  readOnly,
  downloadingPdf,
  pdfError,
  onDownloadPdf,
  onClearPdfError,
  onEdit,
  onDelete,
  onStatusChange,
  allFiles,
  onReloadFiles,
  filesLoading = false,
}: IActRowProps) => {
  const formatMoney = useFormatMoney(2);
  const [expanded, setExpanded] = useState(false);
  const [statusDraft, setStatusDraft] = useState(act.status);
  const [loadingSeen, setLoadingSeen] = useState(false);
  const [history, setHistory] = useState<IActStatusHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  if (loading && !loadingSeen) setLoadingSeen(true);
  if (!loading && loadingSeen) {
    setLoadingSeen(false);
    setStatusDraft(act.status);
  }

  useEffect(() => {
    if (!expanded || readOnly) return;

    let cancelled = false;

    const load = async () => {
      setHistoryLoading(true);
      try {
        const rows = await apiFetch<IActStatusHistoryItem[]>(`/api/projects/${act.projectId}/acts/${act.id}/history`);
        if (!cancelled) setHistory(rows);
      } catch (err) {
        console.error('Ошибка загрузки истории акта:', err);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [expanded, readOnly, act.id]);

  return (
    <div className="border border-gray-200 rounded-lg p-4 mb-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900">Акт №{act.number}</span>
            <span className="text-sm text-gray-500">{formatDate(act.date)}</span>
            <ActStatusBadge status={act.status} />
          </div>
          {act.stage && <p className="text-sm text-gray-700">Этап: {act.stage}</p>}
          {act.comment && (
            <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{act.comment}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-semibold text-gray-900">{formatMoney(act.totalAmount)}</p>
        </div>
      </div>

      {pdfError && (
        <div className="mt-3 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
          {pdfError}
          {onClearPdfError && (
            <button type="button" onClick={onClearPdfError} className="ml-2 text-red-900 font-bold">×</button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 mt-3 min-w-0">
        {onDownloadPdf && (
          <button
            type="button"
            disabled={downloadingPdf || loading}
            onClick={onDownloadPdf}
            className="text-sm text-indigo-700 hover:text-indigo-900 disabled:opacity-50"
          >
            {downloadingPdf ? 'Скачивание...' : 'Скачать PDF'}
          </button>
        )}

        {!readOnly && (
          <>
            <label className="text-sm text-gray-600" htmlFor={`act-status-${act.id}`}>
              Статус:
            </label>
            <select
              id={`act-status-${act.id}`}
              value={statusDraft}
              disabled={loading}
              onChange={(e) => {
                const next = e.target.value as ActStatus;
                setStatusDraft(next);
                onStatusChange(act.id, next);
              }}
              className="border border-gray-300 rounded-md px-2 py-1 text-sm"
            >
              <option value="DRAFT">{getActStatusLabel('DRAFT')}</option>
              <option value="SENT">{getActStatusLabel('SENT')}</option>
              <option value="SIGNED">{getActStatusLabel('SIGNED')}</option>
            </select>
            <button
              type="button"
              disabled={loading}
              onClick={() => onEdit(act)}
              className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
            >
              Редактировать
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                if (window.confirm(`Удалить акт №${act.number}?`)) onDelete(act.id);
              }}
              className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
            >
              {loading ? 'Удаление...' : 'Удалить'}
            </button>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="mt-3 text-sm text-blue-600 hover:text-blue-800"
      >
        {expanded ? 'Скрыть позиции' : 'Показать позиции'}
      </button>

      {expanded && (
        <div className="mt-3 space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-800 mb-2">Включённые позиции</p>
            <ul className="divide-y divide-gray-100 border border-gray-100 rounded-md">
              {act.items.map((item) => (
                <li key={item.id} className="px-3 py-2 text-sm flex justify-between gap-2">
                  <span>
                    <span className="text-gray-500">{item.sectionName}: </span>
                    {item.name} ({item.quantity} {item.unit})
                  </span>
                  <span className="font-medium shrink-0">{formatMoney(item.amount)}</span>
                </li>
              ))}
            </ul>
          </div>

          {!readOnly && (
            <div>
              <p className="text-sm font-medium text-gray-800 mb-2">История подписания</p>
              <ActHistory items={history} loading={historyLoading} />
            </div>
          )}

          <div>
            <p className="text-sm font-medium text-gray-800 mb-2">Файлы акта</p>
            <ActAttachments projectId={act.projectId} actId={act.id} readOnly={readOnly} allFiles={allFiles} onReload={onReloadFiles} filesLoading={filesLoading} />
          </div>
        </div>
      )}
    </div>
  );
};
