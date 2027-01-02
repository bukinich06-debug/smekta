import { formatMoney, type TProjectCurrency } from '@/lib/currency';

export const MATERIALS_DEPOSIT_INSUFFICIENT = 'MATERIALS_DEPOSIT_INSUFFICIENT';

export class MaterialsDepositInsufficientError extends Error {
  readonly allocated: number;
  readonly currency: TProjectCurrency;

  constructor(allocated: number, currency: TProjectCurrency = 'RUB') {
    super(MATERIALS_DEPOSIT_INSUFFICIENT);
    this.name = 'MaterialsDepositInsufficientError';
    this.allocated = allocated;
    this.currency = currency;
  }
}

export const formatMaterialsDepositInsufficient = (
  allocated: number,
  currency: TProjectCurrency = 'RUB'
): string =>
  `На депозите недостаточно средств: уже зачтено в чеки ${formatMoney(allocated, currency, 2)}`;
