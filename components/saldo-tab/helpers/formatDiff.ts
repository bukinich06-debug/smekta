import { formatMoney, type TProjectCurrency } from '@/lib/currency';

export const formatDiffText = (diff: number | null, currency: TProjectCurrency): string => {
  if (diff === null) return '—';
  if (diff > 0) return `+${formatMoney(diff, currency, 2)}`;
  if (diff < 0) return `−${formatMoney(Math.abs(diff), currency, 2)}`;
  return formatMoney(0, currency, 2);
};

export const diffClassName = (diff: number | null): string => {
  if (diff === null) return 'text-gray-400';
  if (diff > 0) return 'text-green-700 font-semibold';
  if (diff < 0) return 'text-red-600 font-semibold';
  return 'text-gray-700';
};
