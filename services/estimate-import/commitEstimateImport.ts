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

  try {
    await dbClient.$transaction(async (tx) => {
      for (const sectionData of input.sections) {
        const maxSortOrder = await tx.estimateSection.findFirst({
          where: { projectId },
          orderBy: { sortOrder: 'desc' },
          select: { sortOrder: true },
        });

        const sectionSortOrder = maxSortOrder ? maxSortOrder.sortOrder + 1 : 0;

        const section = await tx.estimateSection.create({
          data: {
            projectId,
            name: sectionData.name,
            sortOrder: sectionSortOrder,
          },
        });

        let itemSortOrder = 0;

        for (const itemData of sectionData.items) {
          const itemInput: ICreateItemInput = {
            sectionId: section.id,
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
            throw new Error(`Ошибка валидации позиции "${itemData.name}": ${itemValidationError}`);
          }

          await tx.estimateItem.create({
            data: {
              sectionId: section.id,
              sortOrder: itemSortOrder,
              name: itemInput.name,
              unit: itemInput.unit,
              quantity: itemInput.quantity,
              unitPrice: itemInput.unitPrice,
              comment: itemInput.comment || null,
              status: itemInput.status,
              isVisibleToClient: itemInput.isVisibleToClient,
            },
          });

          itemSortOrder++;
        }
      }
    });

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
