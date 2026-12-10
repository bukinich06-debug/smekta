import type { ICreateWorkExpenseInput, IUpdateWorkExpenseInput } from './types';

const isValidAmount = (amount: number): boolean => Number.isFinite(amount) && amount > 0;

const hasExactlyOneLink = (estimateItemId?: number | null, extraWorkId?: number | null): boolean => {
  const hasEstimate = estimateItemId != null;
  const hasExtra = extraWorkId != null;
  return hasEstimate !== hasExtra;
};

export const validateCreateWorkExpense = (input: ICreateWorkExpenseInput): string | null => {
  if (!input.date || Number.isNaN(input.date.getTime())) return 'Укажите дату траты';
  if (!isValidAmount(input.amount)) return 'Сумма должна быть больше нуля';
  if (!hasExactlyOneLink(input.estimateItemId, input.extraWorkId))
    return 'Укажите позицию сметы или допработу';
  return null;
};

export const validateUpdateWorkExpense = (input: IUpdateWorkExpenseInput): string | null => {
  if (input.date !== undefined && Number.isNaN(input.date.getTime())) return 'Укажите корректную дату';
  if (input.amount !== undefined && !isValidAmount(input.amount)) return 'Сумма должна быть больше нуля';
  return null;
};
