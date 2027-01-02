import { formatMoney, type TProjectCurrency } from '@/lib/currency';

export const formatPdfMoney = (amount: number, currency: TProjectCurrency): string =>
  formatMoney(amount, currency, 2);

export const formatPdfQty = (value: string | number): string => {
  const n = typeof value === 'number' ? value : parseFloat(value);
  if (Number.isNaN(n)) return String(value);
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 3,
  }).format(n);
};

export const formatPdfDate = (value: Date | string): string => {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
};
