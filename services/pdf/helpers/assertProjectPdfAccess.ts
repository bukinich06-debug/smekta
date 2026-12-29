import 'server-only';

import type { IAuthUser } from '@/domain/auth';
import { ownsProject } from '@/services/clients/helpers/assertProjectManager';
import { clientRepository } from '@/data/clients';

interface IAccessResult {
  ok: boolean;
  error?: string;
  status?: number;
}

export const assertProjectPdfAccess = async (
  user: IAuthUser,
  projectId: number
): Promise<IAccessResult> => {
  if (user.role === 'ADMIN') {
    if (!(await ownsProject(user.id, projectId)))
      return { ok: false, error: 'Проект не найден', status: 404 };
    return { ok: true };
  }

  if (user.role === 'CLIENT') {
    const clientProjectId = await clientRepository.getClientProjectId(user.id);
    if (!clientProjectId || clientProjectId !== projectId)
      return { ok: false, error: 'Недостаточно прав', status: 403 };
    return { ok: true };
  }

  return { ok: false, error: 'Недостаточно прав', status: 403 };
};
