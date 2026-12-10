import 'server-only';

import { ownsProject } from '@/services/clients/helpers/assertProjectManager';
import { workExpenseRepository } from '@/data/saldo';
import { revalidateSaldoPaths } from './helpers/revalidateSaldoPaths';

interface IResult {
  ok: boolean;
  error?: string;
}

export const deleteWorkExpense = async (
  expenseId: number,
  projectId: number,
  userId: number
): Promise<IResult> => {
  const existing = await workExpenseRepository.getById(expenseId);
  if (!existing || existing.projectId !== projectId) return { ok: false, error: 'Трата не найдена' };

  if (!(await ownsProject(userId, existing.projectId)))
    return { ok: false, error: 'Проект не найден' };

  try {
    await workExpenseRepository.delete(expenseId);
    revalidateSaldoPaths();
    return { ok: true };
  } catch (error) {
    console.error('Ошибка при удалении траты:', error);
    return { ok: false, error: 'Не удалось удалить трату' };
  }
};
