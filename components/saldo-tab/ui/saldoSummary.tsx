'use client';

import type { ISaldoSummary } from '@/domain/saldo';
import { useFormatMoney } from '@/components/shared/currency';

interface ISaldoSummaryProps {
  summary: ISaldoSummary;
}

export const SaldoSummaryCards = ({ summary }: ISaldoSummaryProps) => {
  const formatMoney = useFormatMoney(2);
  const pocketClass =
    summary.inPocket > 0 ? 'text-green-700' : summary.inPocket < 0 ? 'text-red-600' : 'text-gray-900';
  const marginClass =
    summary.marginPercent === null
      ? 'text-gray-400'
      : summary.marginPercent >= 0
        ? 'text-green-700'
        : 'text-red-600';

  return (
    <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-lg border border-gray-200 p-4">
        <p className="text-sm text-gray-500">Получено за выполненное</p>
        <p className="text-xl font-semibold text-gray-900">{formatMoney(summary.receivedDone)}</p>
      </div>
      <div className="rounded-lg border border-gray-200 p-4">
        <p className="text-sm text-gray-500">Потрачено по факту</p>
        <p className="text-xl font-semibold text-gray-900">{formatMoney(summary.spentFact)}</p>
      </div>
      <div className="rounded-lg border border-gray-200 p-4">
        <p className="text-sm text-gray-500">В кармане</p>
        <p className={`text-xl font-semibold ${pocketClass}`}>{formatMoney(summary.inPocket)}</p>
      </div>
      <div className="rounded-lg border border-gray-200 p-4">
        <p className="text-sm text-gray-500">Маржа</p>
        <p className={`text-xl font-semibold ${marginClass}`}>
          {summary.marginPercent === null ? '—' : `${summary.marginPercent}%`}
        </p>
      </div>
    </div>
  );
};
