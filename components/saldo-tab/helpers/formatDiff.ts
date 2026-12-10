import { formatMoney } from './formatMoney';

export const formatDiffText = (diff: number | null): string => {
  if (diff === null) return '—';
  if (diff > 0) return `+${formatMoney(diff)}`;
  if (diff < 0) return `−${formatMoney(Math.abs(diff))}`;
  return formatMoney(0);
};

export const diffClassName = (diff: number | null): string => {
  if (diff === null) return 'text-gray-400';
  if (diff > 0) return 'text-green-700 font-semibold';
  if (diff < 0) return 'text-red-600 font-semibold';
  return 'text-gray-700';
};
