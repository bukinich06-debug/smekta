import 'server-only';

import { ownsProject } from '@/services/clients/helpers/assertProjectManager';
import {
  workExpenseRepository,
  estimateItemBelongsToProject,
  extraWorkBelongsToProject,
} from '@/data/saldo';
import { validateCreateWorkExpense } from '@/domain/saldo';
import type { ICreateWorkExpenseInput, IWorkExpense } from '@/domain/saldo';
import { revalidateSaldoPaths } from './helpers/revalidateSaldoPaths';

interface IResult {
  ok: boolean;
  data?: IWorkExpense;
  error?: string;
}

const assertLineBelongsToProject = async (input: ICreateWorkExpenseInput): Promise<string | null> => {
  if (input.estimateItemId != null) {
    if (!(await estimateItemBelongsToProject(input.estimateItemId, input.projectId)))
      return 'Позиция сметы не найдена в этом проекте';
    return null;
  }

  if (input.extraWorkId != null) {
    if (!(await extraWorkBelongsToProject(input.extraWorkId, input.projectId)))
      return 'Допработа не найдена в этом проекте';
  }

  return null;
};

export const createWorkExpense = async (
  input: ICreateWorkExpenseInput,
  userId: number
): Promise<IResult> => {
  if (!(await ownsProject(userId, input.projectId)))
    return { ok: false, error: 'Проект не найден' };

  const validationError = validateCreateWorkExpense(input);
  if (validationError) return { ok: false, error: validationError };

  const linkError = await assertLineBelongsToProject(input);
  if (linkError) return { ok: false, error: linkError };

  try {
    const data = await workExpenseRepository.create(input, userId);
    revalidateSaldoPaths();
    return { ok: true, data };
  } catch (error) {
    console.error('Ошибка при создании траты:', error);
    return { ok: false, error: 'Не удалось сохранить трату' };
  }
};
