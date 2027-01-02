'use client';

import type { ISaldoMovement } from '@/domain/saldo';
import { useFormatMoney } from '@/components/shared/currency';
import { formatDate } from '../helpers/formatDate';

interface IMovementsListProps {
  movements: ISaldoMovement[];
}

export const MovementsList = ({ movements }: IMovementsListProps) => {
  const formatMoney = useFormatMoney(2);

  return (
    <div className="min-w-0">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">Движение средств</h3>
      <div className="min-w-0 overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-[560px] w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase">Дата</th>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase">Работа</th>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase">Комментарий</th>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase text-right">Сумма</th>
            </tr>
          </thead>
          <tbody>
            {movements.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-sm text-gray-500">
                  Трат пока нет
                </td>
              </tr>
            )}
            {movements.map((row) => (
              <tr key={row.id} className="border-b border-gray-100">
                <td className="px-3 py-2 text-sm text-gray-700 whitespace-nowrap">
                  {formatDate(row.date)}
                </td>
                <td className="px-3 py-2 text-sm text-gray-900">{row.workName}</td>
                <td className="px-3 py-2 text-sm text-gray-500">{row.comment || '—'}</td>
                <td className="px-3 py-2 text-sm text-right font-medium text-red-600 whitespace-nowrap">
                  −{formatMoney(row.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
