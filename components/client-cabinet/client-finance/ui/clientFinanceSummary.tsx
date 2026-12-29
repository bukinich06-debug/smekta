import type { IProjectFinanceSummary } from '@/domain/finance';
import { formatMoney } from '../helpers/formatMoney';

interface IClientFinanceSummaryProps {
  summary: IProjectFinanceSummary;
}

export const ClientFinanceSummary = ({ summary }: IClientFinanceSummaryProps) => (
  <div className="mb-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
      <div className="rounded-lg border border-gray-200 p-4 min-w-0">
        <p className="text-sm text-gray-500">Поступило</p>
        <p className="text-xl font-semibold text-green-700 break-words">{formatMoney(summary.receivedTotal)}</p>
      </div>
      <div className="rounded-lg border border-gray-200 p-4 min-w-0">
        <p className="text-sm text-gray-500">Освоено</p>
        <p className="text-xl font-semibold text-gray-900 break-words">{formatMoney(summary.masteredTotal)}</p>
      </div>
      <div className="rounded-lg border border-gray-200 p-4 min-w-0">
        <p className="text-sm text-gray-500">Остаток</p>
        <p className="text-xl font-semibold text-blue-700 break-words">{formatMoney(summary.balanceOnHand)}</p>
      </div>
      <div className="rounded-lg border border-gray-200 p-4 min-w-0">
        <p className="text-sm text-gray-500">К доплате</p>
        <p className="text-xl font-semibold text-red-600 break-words">{formatMoney(summary.dueNow)}</p>
      </div>
    </div>
  </div>
);
