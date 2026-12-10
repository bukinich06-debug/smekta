import 'server-only';

import { ownsProject } from '@/services/clients/helpers/assertProjectManager';
import { loadProjectSaldo } from '@/data/saldo';
import type { IProjectSaldo } from '@/domain/saldo';

interface IResult {
  ok: boolean;
  data?: IProjectSaldo;
  error?: string;
}

export const getProjectSaldo = async (projectId: number, userId: number): Promise<IResult> => {
  if (!(await ownsProject(userId, projectId)))
    return { ok: false, error: 'Проект не найден' };

  try {
    const data = await loadProjectSaldo(projectId);
    if (!data) return { ok: false, error: 'Проект не найден' };
    return { ok: true, data };
  } catch (error) {
    console.error('Ошибка при загрузке сальдо:', error);
    return { ok: false, error: 'Не удалось загрузить сальдо' };
  }
};
