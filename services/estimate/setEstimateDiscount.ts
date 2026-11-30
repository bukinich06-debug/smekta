import 'server-only';

import { dbClient } from '@/data/shared/dbClient';
import { ownsProject } from '@/services/clients/helpers/assertProjectManager';

interface ISetDiscountResult {
  ok: boolean;
  error?: string;
}

export const setEstimateDiscount = async (
  projectId: number,
  userId: number,
  discountPercent: number | null
): Promise<ISetDiscountResult> => {
  if (!(await ownsProject(userId, projectId))) {
    return { ok: false, error: 'Проект не найден' };
  }

  if (discountPercent !== null) {
    if (typeof discountPercent !== 'number' || isNaN(discountPercent)) {
      return { ok: false, error: 'Скидка должна быть числом' };
    }

    if (discountPercent < 0 || discountPercent > 100) {
      return { ok: false, error: 'Скидка должна быть от 0 до 100%' };
    }
  }

  await dbClient.project.update({
    where: { id: projectId },
    data: { estimateDiscountPercent: discountPercent },
  });

  return { ok: true };
};
