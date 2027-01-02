import type { IAdminStatsSummary } from '@/domain/stats';
import type { TProjectCurrency } from '@/lib/currency';
import { formatMargin, formatMoney, formatMoneySigned } from '../helpers/formatMoney';

interface IStatsKpiGridProps {
  summary: IAdminStatsSummary;
  currency: TProjectCurrency;
}

export const StatsKpiGrid = ({ summary, currency }: IStatsKpiGridProps) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 min-w-0">
    <div className="bg-white shadow rounded-lg p-4 min-w-0">
      <p className="text-sm text-gray-500">Выполнено по смете</p>
      <p className="text-xl sm:text-2xl font-bold text-gray-900 break-words">
        {formatMoney(summary.earnedTotal, currency)}
      </p>
    </div>
    <div className="bg-white shadow rounded-lg p-4 min-w-0">
      <p className="text-sm text-gray-500">Потрачено на рабочих</p>
      <p className="text-xl sm:text-2xl font-bold text-gray-900 break-words">
        {formatMoney(summary.spentTotal, currency)}
      </p>
    </div>
    <div className="bg-white shadow rounded-lg p-4 min-w-0">
      <p className="text-sm text-gray-500">В кармане</p>
      <p
        className={`text-xl sm:text-2xl font-bold break-words ${
          summary.profitTotal >= 0 ? 'text-green-700' : 'text-red-600'
        }`}
      >
        {formatMoneySigned(summary.profitTotal, currency)}
      </p>
    </div>
    <div className="bg-white shadow rounded-lg p-4 min-w-0">
      <p className="text-sm text-gray-500">Средняя маржа</p>
      <p className="text-xl sm:text-2xl font-bold text-gray-900 break-words">
        {formatMargin(summary.marginPercent)}
      </p>
    </div>
  </div>
);
