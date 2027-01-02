'use client';

import type { ExtraWorkStatus } from '@prisma/client';
import type { IExtraWork } from '@/domain/extra-works';
import { getExtraWorkStatusLabel } from '@/domain/extra-works';
import { formatDate } from '../helpers/formatDate';
import { useFormatMoney } from '@/components/shared/currency';

type TRowStatus = 'PENDING' | 'AGREED' | 'DONE';

interface IExtraWorkRowProps {
  work: IExtraWork;
  loading: boolean;
  readOnly?: boolean;
  onEdit: (work: IExtraWork) => void;
  onDelete: (id: number) => void;
  onSetStatus: (id: number, status: TRowStatus) => void;
  onToggleVisibility: (id: number) => void;
  onToggleBudget: (id: number) => void;
}

const STATUS_OPTIONS: { value: TRowStatus; label: string }[] = [
  { value: 'PENDING', label: 'Ожидает' },
  { value: 'AGREED', label: 'Согласовано' },
  { value: 'DONE', label: 'Выполнено' },
];

const statusBadgeClass = (status: ExtraWorkStatus) => {
  if (status === 'DONE') return 'bg-indigo-100 text-indigo-800';
  if (status === 'AGREED') return 'bg-green-100 text-green-800';
  return 'bg-gray-100 text-gray-700';
};

export const ExtraWorkRow = ({
  work,
  loading,
  readOnly,
  onEdit,
  onDelete,
  onSetStatus,
  onToggleVisibility,
  onToggleBudget,
}: IExtraWorkRowProps) => {
  const formatMoney = useFormatMoney(2);
  const rowClass = !work.isVisibleToClient && !readOnly
    ? 'border border-amber-200 bg-amber-50 rounded-lg p-4 mb-3'
    : 'border border-gray-200 rounded-lg p-4 mb-3';

  const selectValue: TRowStatus =
    work.status === 'DONE' || work.status === 'AGREED' ? work.status : 'PENDING';

  return (
    <div className={`${rowClass}${loading ? ' opacity-60' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-sm text-gray-500">{formatDate(work.date)}</span>
            {readOnly && (
              <span className={`text-xs px-2 py-0.5 rounded ${statusBadgeClass(work.status)}`}>
                {getExtraWorkStatusLabel(work.status)}
              </span>
            )}
            {readOnly && work.includedInBudget && (
              <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-800">В бюджете</span>
            )}
          </div>
          <p className="text-gray-900 font-medium whitespace-pre-wrap">{work.description}</p>
          <p className="text-sm text-gray-600 mt-1">
            {work.quantity} {work.unit} × {formatMoney(parseFloat(work.unitPrice))}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-semibold text-gray-900">{formatMoney(work.amount)}</p>
        </div>
      </div>

      {!readOnly && (
        <div className="mt-3 pt-3 border-t border-gray-200/80 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <label className="text-xs text-gray-500 shrink-0" htmlFor={`extra-status-${work.id}`}>
              Статус
            </label>
            <select
              id={`extra-status-${work.id}`}
              value={selectValue}
              disabled={loading}
              onChange={(e) => onSetStatus(work.id, e.target.value as TRowStatus)}
              className="min-w-0 max-w-full text-sm border border-gray-300 rounded-md px-2 py-1.5 bg-white disabled:opacity-50"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>

            <button
              type="button"
              disabled={loading}
              onClick={() => onToggleVisibility(work.id)}
              className={`text-xs px-2.5 py-1.5 rounded-md border disabled:opacity-50 ${
                work.isVisibleToClient
                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              {work.isVisibleToClient ? 'Видно клиенту' : 'Скрыто'}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => onToggleBudget(work.id)}
              className={`text-xs px-2.5 py-1.5 rounded-md border disabled:opacity-50 ${
                work.includedInBudget
                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                  : 'border-gray-200 bg-gray-50 text-gray-700'
              }`}
            >
              {work.includedInBudget ? 'В бюджете' : 'Не в бюджете'}
            </button>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              disabled={loading}
              onClick={() => onEdit(work)}
              className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
            >
              Редактировать
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                if (window.confirm('Удалить допработу?')) onDelete(work.id);
              }}
              className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
            >
              Удалить
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
