import { formatMoney } from '../helpers/formatMoney';
import type { TProjectCurrency } from '@/lib/currency';
import { CardHeaderSection, CardHeaderField } from './cardHeaderSection';

interface ICardHeaderBudgetProps {
  currency: TProjectCurrency;
  estimateBase: number;
  estimateDiscountPercent: number | null;
  estimateDiscount: number;
  estimateDiscounted: number;
  extraWorksTotal: number;
  receivedTotal: number;
  masteredTotal: number;
  balanceOnHand: number;
  dueNow: number;
  stillNeededForWorks: number;
  loading?: boolean;
  error?: string | null;
}

export const CardHeaderBudget = ({
  currency,
  estimateBase,
  estimateDiscountPercent,
  estimateDiscount,
  estimateDiscounted,
  extraWorksTotal,
  receivedTotal,
  masteredTotal,
  balanceOnHand,
  dueNow,
  stillNeededForWorks,
  loading = false,
  error = null,
}: ICardHeaderBudgetProps) => {
  if (loading) {
    return (
      <CardHeaderSection title="Бюджет">
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="h-4 w-24 bg-gray-200 rounded mb-1"></div>
              <div className="h-5 w-28 bg-gray-200 rounded"></div>
            </div>
            <div>
              <div className="h-4 w-20 bg-gray-200 rounded mb-1"></div>
              <div className="h-5 w-28 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="h-4 w-28 bg-gray-200 rounded mb-1"></div>
              <div className="h-5 w-28 bg-gray-200 rounded"></div>
            </div>
            <div>
              <div className="h-4 w-24 bg-gray-200 rounded mb-1"></div>
              <div className="h-5 w-28 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="h-4 w-24 bg-gray-200 rounded mb-1"></div>
              <div className="h-5 w-28 bg-gray-200 rounded"></div>
            </div>
            <div>
              <div className="h-4 w-32 bg-gray-200 rounded mb-1"></div>
              <div className="h-5 w-28 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="h-4 w-32 bg-gray-200 rounded mb-1"></div>
              <div className="h-5 w-28 bg-gray-200 rounded"></div>
            </div>
            <div>
              <div className="h-4 w-40 bg-gray-200 rounded mb-1"></div>
              <div className="h-5 w-28 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </CardHeaderSection>
    );
  }

  if (error) {
    return (
      <CardHeaderSection title="Бюджет">
        <p className="text-sm text-red-600">{error}</p>
      </CardHeaderSection>
    );
  }

  const hasDiscount = estimateDiscountPercent !== null && estimateDiscountPercent > 0;

  return (
    <CardHeaderSection title="Бюджет">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <CardHeaderField label="Смета" hint="Сумма позиций сметы без допработ и без скидки">
            {formatMoney(estimateBase, currency)}
          </CardHeaderField>
          {hasDiscount ? (
            <CardHeaderField
              label={`Скидка ${estimateDiscountPercent}%`}
              hint="Скидка применяется только к смете, не к допработам"
            >
              <span className="text-green-600">−{formatMoney(estimateDiscount, currency)}</span>
            </CardHeaderField>
          ) : (
            <CardHeaderField label="Допработы" hint="Согласованные и выполненные допработы, включённые в общий бюджет">
              {formatMoney(extraWorksTotal, currency)}
            </CardHeaderField>
          )}
        </div>

        {hasDiscount && (
          <div className="grid grid-cols-2 gap-4">
            <CardHeaderField label="Смета со скидкой" hint="Смета после применения скидки">
              {formatMoney(estimateDiscounted, currency)}
            </CardHeaderField>
            <CardHeaderField label="Допработы" hint="Согласованные и выполненные допработы, включённые в общий бюджет">
              {formatMoney(extraWorksTotal, currency)}
            </CardHeaderField>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <CardHeaderField label="Освоено">{formatMoney(masteredTotal, currency)}</CardHeaderField>
          <CardHeaderField label="Поступило">
            <span className="text-green-600">{formatMoney(receivedTotal, currency)}</span>
          </CardHeaderField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <CardHeaderField label="Остаток на руках">
            <span className="text-blue-700">{formatMoney(balanceOnHand, currency)}</span>
          </CardHeaderField>
          <CardHeaderField label="К доплате сейчас" hint="Допработы без бюджета плюс нехватка на счёте работ">
            <span className="text-red-600">{formatMoney(dueNow, currency)}</span>
          </CardHeaderField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <CardHeaderField
            label="Нужно ещё до конца сметы"
            hint="Смета со скидкой плюс допработы в бюджете минус поступления на работы (с учётом переводов)"
          >
            <span className="text-amber-700">{formatMoney(stillNeededForWorks, currency)}</span>
          </CardHeaderField>
        </div>
      </div>
    </CardHeaderSection>
  );
};
