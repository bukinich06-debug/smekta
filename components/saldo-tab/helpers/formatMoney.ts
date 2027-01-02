import { formatMoney as formatMoneyBase, type TProjectCurrency } from '@/lib/currency';

export const formatMoney = (amount: number, currency: TProjectCurrency) =>
  formatMoneyBase(amount, currency, 2);
