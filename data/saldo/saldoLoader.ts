import { dbClient } from '@/data/shared/dbClient';
import { computeSaldo } from '@/domain/saldo';
import type { IComputeSaldoInput, IProjectSaldo } from '@/domain/saldo';

export const loadProjectSaldo = async (projectId: number): Promise<IProjectSaldo | null> => {
  const project = await dbClient.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      estimateDiscountPercent: true,
      estimateSections: {
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        select: {
          id: true,
          name: true,
          sortOrder: true,
          items: {
            orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
            select: {
              id: true,
              name: true,
              quantity: true,
              unitPrice: true,
              sortOrder: true,
              actItems: {
                where: { act: { status: 'SIGNED' } },
                select: { id: true },
                take: 1,
              },
            },
          },
        },
      },
      extraWorks: {
        orderBy: [{ date: 'desc' }, { id: 'desc' }],
        select: {
          id: true,
          description: true,
          quantity: true,
          unitPrice: true,
          status: true,
          date: true,
        },
      },
      workExpenses: {
        orderBy: [{ date: 'desc' }, { id: 'desc' }],
        select: {
          id: true,
          estimateItemId: true,
          extraWorkId: true,
          date: true,
          amount: true,
          comment: true,
        },
      },
    },
  });

  if (!project) return null;

  const input: IComputeSaldoInput = {
    projectId: project.id,
    discountPercent:
      project.estimateDiscountPercent !== null ? Number(project.estimateDiscountPercent) : null,
    estimateSections: project.estimateSections.map((section) => ({
      id: section.id,
      name: section.name,
      sortOrder: section.sortOrder,
      items: section.items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        sortOrder: item.sortOrder,
        hasActItem: item.actItems.length > 0,
      })),
    })),
    extraWorks: project.extraWorks.map((work) => ({
      id: work.id,
      description: work.description,
      quantity: Number(work.quantity),
      unitPrice: Number(work.unitPrice),
      status: work.status,
      date: work.date,
    })),
    expenses: project.workExpenses.map((row) => ({
      id: row.id,
      estimateItemId: row.estimateItemId,
      extraWorkId: row.extraWorkId,
      date: row.date,
      amount: Number(row.amount),
      comment: row.comment,
    })),
  };

  return computeSaldo(input);
};
