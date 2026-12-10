import 'server-only';

import { ownsProject } from '@/services/clients/helpers/assertProjectManager';
import { workExpenseRepository } from '@/data/saldo';
import { validateUpdateWorkExpense } from '@/domain/saldo';
import type { IUpdateWorkExpenseInput, IWorkExpense } from '@/domain/saldo';
import { revalidateSaldoPaths } from './helpers/revalidateSaldoPaths';

interface IResult {
  ok: boolean;
  data?: IWorkExpense;
  error?: string;
}

export const updateWorkExpense = async (
  expenseId: number,
  projectId: number,
  input: IUpdateWorkExpenseInput,
  userId: number
): Promise<IResult> => {
  const existing = await workExpenseRepository.getById(expenseId);
  if (!existing || existing.projectId !== projectId) return { ok: false, error: 'Трата не найдена' };

  if (!(await ownsProject(userId, existing.projectId)))
    return { ok: false, error: 'Проект не найден' };

  const validationError = validateUpdateWorkExpense(input);
  if (validationError) return { ok: false, error: validationError };

  try {
    const data = await workExpenseRepository.update(expenseId, input);
    revalidateSaldoPaths();
    return { ok: true, data };
  } catch (error) {
    console.error('Ошибка при обновлении траты:', error);
    return { ok: false, error: 'Не удалось обновить трату' };
  }
};
