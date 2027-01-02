export type TProjectCurrency = 'BYN' | 'USD' | 'RUB';

export interface IProjectCurrencyOption {
  value: TProjectCurrency;
  symbol: string;
  label: string;
  shortLabel: string;
}

export const PROJECT_CURRENCIES: IProjectCurrencyOption[] = [
  { value: 'BYN', symbol: 'BYN', shortLabel: 'BYN', label: 'BYN — Белорусский рубль' },
  { value: 'USD', symbol: '$', shortLabel: '$ (USD)', label: '$ — Доллар США (USD)' },
  { value: 'RUB', symbol: '₽', shortLabel: '₽ (RUB)', label: '₽ — Российский рубль (RUB)' },
];

export const isValidProjectCurrency = (value: unknown): value is TProjectCurrency =>
  value === 'BYN' || value === 'USD' || value === 'RUB';

export const getCurrencySymbol = (currency: TProjectCurrency): string => {
  if (currency === 'BYN') return 'BYN';
  if (currency === 'USD') return '$';
  return '₽';
};

export const formatMoney = (
  amount: number,
  currency: TProjectCurrency,
  fractionDigits = 0
): string => {
  const formatted = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);

  return `${formatted} ${getCurrencySymbol(currency)}`;
};

export const formatMoneySigned = (
  amount: number,
  currency: TProjectCurrency,
  fractionDigits = 0
): string => {
  if (amount > 0) return `+${formatMoney(amount, currency, fractionDigits)}`;
  if (amount < 0) return `−${formatMoney(Math.abs(amount), currency, fractionDigits)}`;
  return formatMoney(0, currency, fractionDigits);
};
