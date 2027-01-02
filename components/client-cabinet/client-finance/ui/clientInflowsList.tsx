'use client';

import type { IProjectInflow } from '@/domain/finance';
import { useFormatMoney } from '@/components/shared/currency';
import { formatDate } from '../helpers/formatDate';

interface IClientInflowsListProps {
  inflows: IProjectInflow[];
}

export const ClientInflowsList = ({ inflows }: IClientInflowsListProps) => {
  const formatMoney = useFormatMoney(2);

  return (
    <div className="min-w-0">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">Поступления</h3>

      {inflows.length === 0 && (
        <p className="text-sm text-gray-500">Поступлений пока нет.</p>
      )}

      <div className="space-y-3">
        {inflows.map((row) => (
          <div key={row.id} className="border border-gray-200 rounded-lg p-3 min-w-0">
            <div className="flex justify-between gap-3 min-w-0">
              <p className="font-medium text-gray-900 break-words">{formatMoney(row.amount)}</p>
              <p className="text-sm text-gray-500 shrink-0">{formatDate(row.date)}</p>
            </div>
            {row.comment && (
              <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap break-words">{row.comment}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
