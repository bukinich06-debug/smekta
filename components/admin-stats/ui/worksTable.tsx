import Link from 'next/link';
import type { IAdminStatsWorkRow } from '@/domain/stats';
import type { TProjectCurrency } from '@/lib/currency';
import { formatMargin, formatMoney, formatMoneySigned } from '../helpers/formatMoney';

interface IWorksTableProps {
  title: string;
  accent: 'green' | 'red';
  rows: IAdminStatsWorkRow[];
  currency: TProjectCurrency;
  emptyText: string;
}

const profitClass = (row: IAdminStatsWorkRow): string => {
  if (row.kind === 'loss') return 'text-red-600 font-semibold';
  if (row.kind === 'low_margin') return 'text-amber-600 font-semibold';
  return 'text-green-700 font-semibold';
};

const badge = (row: IAdminStatsWorkRow) => {
  if (row.kind === 'loss')
    return <span className="text-xs px-1.5 py-0.5 rounded bg-red-100 text-red-700">Убыток</span>;
  if (row.kind === 'low_margin')
    return <span className="text-xs px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">Низкая маржа</span>;
  return null;
};

export const WorksTable = ({ title, accent, rows, currency, emptyText }: IWorksTableProps) => {
  const borderClass = accent === 'green' ? 'border-green-100' : 'border-red-100';
  const titleClass = accent === 'green' ? 'text-green-800' : 'text-red-800';

  return (
    <div className={`bg-white shadow rounded-lg border ${borderClass} min-w-0 overflow-hidden`}>
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className={`text-base font-semibold ${titleClass}`}>{title}</h3>
      </div>

      {rows.length === 0 && (
        <p className="px-4 py-6 text-sm text-gray-500">{emptyText}</p>
      )}

      {rows.length > 0 && (
        <div className="overflow-x-auto w-full min-w-0">
          <table className="w-full text-sm min-w-[520px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Работа</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-600">По смете</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-600">Потрачено</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-600">В кармане</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-600">Маржа</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.projectId}-${row.sectionName}-${row.id}`} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-3 py-2 align-top min-w-0">
                    <Link
                      href={`/admin/clients/${row.clientId}?tab=saldo`}
                      className="text-blue-700 hover:text-blue-900 font-medium"
                    >
                      {row.name}
                    </Link>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <p className="text-xs text-gray-500 break-words">
                        {row.projectLabel} · {row.sectionName}
                      </p>
                      {badge(row)}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap text-gray-800">
                    {formatMoney(row.earned, currency)}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap text-gray-800">
                    {formatMoney(row.spent, currency)}
                  </td>
                  <td className={`px-3 py-2 text-right whitespace-nowrap ${profitClass(row)}`}>
                    {formatMoneySigned(row.profit, currency)}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap text-gray-800">
                    {formatMargin(row.marginPercent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
