import 'server-only';

import { ownsProject } from '@/services/clients/helpers/assertProjectManager';
import { dbClient } from '@/data/shared/dbClient';
import { validateEstimateImportCommit } from '@/domain/estimate-import';
import { validateCreateItem } from '@/domain/estimates/validation';
import type { IEstimateImportCommitInput } from '@/domain/estimate-import';
import type { ICreateItemInput } from '@/domain/estimates';
import { revalidatePath } from 'next/cache';

interface ICommitResult {
  ok: boolean;
  error?: string;
}

export const commitEstimateImport = async (
  projectId: number,
  userId: number,
  input: IEstimateImportCommitInput
): Promise<ICommitResult> => {
  if (!(await ownsProject(userId, projectId))) {
    return { ok: false, error: 'Проект не найден' };
  }

  const validationError = validateEstimateImportCommit(input);
  if (validationError) return { ok: false, error: validationError };

  for (const sectionData of input.sections) {
    for (const itemData of sectionData.items) {
      const itemInput: ICreateItemInput = {
        sectionId: 0,
        name: itemData.name,
        unit: itemData.unit,
        quantity: itemData.quantity,
        unitPrice: itemData.unitPrice,
        comment: itemData.comment || undefined,
        status: 'DRAFT',
        isVisibleToClient: true,
      };

      const itemValidationError = validateCreateItem(itemInput);
      if (itemValidationError) {
        return {
          ok: false,
          error: `Ошибка валидации позиции "${itemData.name}": ${itemValidationError}`,
        };
      }
    }
  }

  try {
    await dbClient.$transaction(
      async (tx) => {
        const maxSortOrderRow = await tx.estimateSection.findFirst({
          where: { projectId },
          orderBy: { sortOrder: 'desc' },
          select: { sortOrder: true },
        });

        let sectionSortOrder = maxSortOrderRow ? maxSortOrderRow.sortOrder + 1 : 0;

        for (const sectionData of input.sections) {
          const section = await tx.estimateSection.create({
            data: {
              projectId,
              name: sectionData.name,
              sortOrder: sectionSortOrder,
            },
          });

          if (sectionData.items.length > 0) {
            await tx.estimateItem.createMany({
              data: sectionData.items.map((itemData, index) => ({
                sectionId: section.id,
                sortOrder: index,
                name: itemData.name,
                unit: itemData.unit,
                quantity: itemData.quantity,
                unitPrice: itemData.unitPrice,
                comment: itemData.comment || null,
                status: 'DRAFT' as const,
                isVisibleToClient: true,
              })),
            });
          }

          sectionSortOrder++;
        }
      },
      {
        timeout: 30000,
        maxWait: 10000,
      }
    );

    revalidatePath('/admin/clients/[id]', 'page');
    return { ok: true };
  } catch (error) {
    if (error instanceof Error) {
      return {
        ok: false,
        error: error.message,
      };
    }

    return {
      ok: false,
      error: 'Ошибка при сохранении сметы в базу данных',
    };
  }
};
