import {
  formatMoney as formatMoneyBase,
  formatMoneySigned as formatMoneySignedBase,
  type TProjectCurrency,
} from '@/lib/currency';

export const formatMoney = (amount: number, currency: TProjectCurrency) =>
  formatMoneyBase(amount, currency, 0);

export const formatMoneySigned = (amount: number, currency: TProjectCurrency) =>
  formatMoneySignedBase(amount, currency, 0);

export const formatMargin = (value: number | null): string => {
  if (value === null) return '—';
  return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(value)}%`;
};
