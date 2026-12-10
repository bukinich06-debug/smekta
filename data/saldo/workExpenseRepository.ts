import { dbClient } from '@/data/shared/dbClient';
import type { WorkExpense } from '@prisma/client';
import type {
  ICreateWorkExpenseInput,
  IUpdateWorkExpenseInput,
  IWorkExpense,
  IWorkExpenseRepository,
} from '@/domain/saldo';

const mapRow = (row: WorkExpense): IWorkExpense => ({
  id: row.id,
  projectId: row.projectId,
  estimateItemId: row.estimateItemId,
  extraWorkId: row.extraWorkId,
  date: row.date,
  amount: Number(row.amount),
  comment: row.comment,
  addedById: row.addedById,
  createdAt: row.createdAt,
});

export const workExpenseRepository: IWorkExpenseRepository = {
  async getByProjectId(projectId: number): Promise<IWorkExpense[]> {
    const rows = await dbClient.workExpense.findMany({
      where: { projectId },
      orderBy: [{ date: 'desc' }, { id: 'desc' }],
    });

    return rows.map(mapRow);
  },

  async getById(id: number): Promise<IWorkExpense | null> {
    const row = await dbClient.workExpense.findUnique({ where: { id } });
    return row ? mapRow(row) : null;
  },

  async create(input: ICreateWorkExpenseInput, addedById: number): Promise<IWorkExpense> {
    const row = await dbClient.workExpense.create({
      data: {
        projectId: input.projectId,
        estimateItemId: input.estimateItemId ?? null,
        extraWorkId: input.extraWorkId ?? null,
        date: input.date,
        amount: input.amount,
        comment: input.comment?.trim() || null,
        addedById,
      },
    });

    return mapRow(row);
  },

  async update(id: number, input: IUpdateWorkExpenseInput): Promise<IWorkExpense> {
    const row = await dbClient.workExpense.update({
      where: { id },
      data: {
        date: input.date,
        amount: input.amount,
        comment: input.comment === undefined ? undefined : input.comment?.trim() || null,
      },
    });

    return mapRow(row);
  },

  async delete(id: number): Promise<void> {
    await dbClient.workExpense.delete({ where: { id } });
  },
};

export const estimateItemBelongsToProject = async (
  estimateItemId: number,
  projectId: number
): Promise<boolean> => {
  const item = await dbClient.estimateItem.findUnique({
    where: { id: estimateItemId },
    select: { section: { select: { projectId: true } } },
  });
  return !!item && item.section.projectId === projectId;
};

export const extraWorkBelongsToProject = async (
  extraWorkId: number,
  projectId: number
): Promise<boolean> => {
  const work = await dbClient.extraWork.findUnique({
    where: { id: extraWorkId },
    select: { projectId: true },
  });
  return !!work && work.projectId === projectId;
};
