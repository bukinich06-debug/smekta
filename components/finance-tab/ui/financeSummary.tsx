import type { IProjectFinanceSummary } from '@/domain/finance';
import { formatMoney } from '../helpers/formatMoney';
import { Tooltip } from '@/components/shared/tooltip';

interface IFinanceSummaryProps {
  summary: IProjectFinanceSummary;
  showStillNeeded?: boolean;
}

export const FinanceSummary = ({ summary, showStillNeeded }: IFinanceSummaryProps) => {
  const hasDiscount = summary.estimateDiscountPercent !== null && summary.estimateDiscountPercent > 0;

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">Бюджет проекта</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">
            <Tooltip content="Сумма позиций сметы без допработ и без скидки">
              <span className="border-b border-dotted border-gray-400">Смета</span>
            </Tooltip>
          </p>
          <p className="text-xl font-semibold text-gray-900">{formatMoney(summary.estimateBase)}</p>
        </div>

        {hasDiscount && (
          <>
            <div className="rounded-lg border border-green-100 bg-green-50 p-4">
              <p className="text-sm text-gray-500">
                <Tooltip content="Скидка применяется только к смете, не к допработам">
                  <span className="border-b border-dotted border-gray-400">
                    Скидка {summary.estimateDiscountPercent}%
                  </span>
                </Tooltip>
              </p>
              <p className="text-xl font-semibold text-green-700">−{formatMoney(summary.estimateDiscount)}</p>
            </div>

            <div className="rounded-lg border border-gray-200 p-4">
              <p className="text-sm text-gray-500">
                <Tooltip content="Смета после применения скидки">
                  <span className="border-b border-dotted border-gray-400">Смета со скидкой</span>
                </Tooltip>
              </p>
              <p className="text-xl font-semibold text-gray-900">{formatMoney(summary.estimateDiscounted)}</p>
            </div>
          </>
        )}

        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">
            <Tooltip content="Согласованные и выполненные допработы, включённые в общий бюджет">
              <span className="border-b border-dotted border-gray-400">Допработы</span>
            </Tooltip>
          </p>
          <p className="text-xl font-semibold text-gray-900">{formatMoney(summary.extraWorksTotal)}</p>
        </div>

        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Поступило</p>
          <p className="text-xl font-semibold text-green-700">{formatMoney(summary.receivedTotal)}</p>
        </div>

        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Освоено</p>
          <p className="text-xl font-semibold text-gray-900">{formatMoney(summary.masteredTotal)}</p>
        </div>

        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Остаток на руках</p>
          <p className="text-xl font-semibold text-blue-700">{formatMoney(summary.balanceOnHand)}</p>
        </div>

        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">
            <Tooltip content="Допработы без бюджета плюс нехватка на счёте работ">
              <span className="border-b border-dotted border-gray-400">К доплате сейчас</span>
            </Tooltip>
          </p>
          <p className="text-xl font-semibold text-red-600">{formatMoney(summary.dueNow)}</p>
        </div>

        {showStillNeeded && (
          <div className="rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-500">
              <Tooltip content="Смета со скидкой плюс допработы в бюджете минус поступления на работы (с учётом переводов)">
                <span className="border-b border-dotted border-gray-400">Нужно ещё до конца сметы</span>
              </Tooltip>
            </p>
            <p className="text-xl font-semibold text-amber-700">
              {formatMoney(summary.stillNeededForWorks)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
