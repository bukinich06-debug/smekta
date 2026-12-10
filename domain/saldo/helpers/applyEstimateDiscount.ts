import { roundMoney } from '@/domain/finance/helpers/roundMoney';

/** Base line amount (qty × price), then project estimate discount if any. */
export const applyEstimateLineDiscount = (
  quantity: number,
  unitPrice: number,
  discountPercent: number | null
): number => {
  const base = roundMoney(Number(quantity) * Number(unitPrice));
  if (discountPercent === null || discountPercent <= 0) return base;

  const discountAmount = roundMoney((base * discountPercent) / 100);
  return roundMoney(base - discountAmount);
};
