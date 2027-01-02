'use client';

import {
  formatMoney as formatMoneyBase,
  formatMoneySigned as formatMoneySignedBase,
} from '@/lib/currency';
import { useCurrency } from './currencyContext';

export const useFormatMoney = (fractionDigits = 2) => {
  const currency = useCurrency();
  return (amount: number) => formatMoneyBase(amount, currency, fractionDigits);
};

export const useFormatMoneySigned = (fractionDigits = 0) => {
  const currency = useCurrency();
  return (amount: number) => formatMoneySignedBase(amount, currency, fractionDigits);
};
