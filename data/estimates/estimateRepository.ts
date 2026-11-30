import { Prisma } from '@prisma/client';
import { dbClient } from '@/data/shared/dbClient';
import {
  EstimateItemDeleteBlockedError,
  EstimateSectionDeleteBlockedError,
} from '@/data/estimates/helpers/estimateDeleteBlockedError';
import { getActNumbersForEstimateItems } from '@/data/estimates/helpers/getActNumbersForEstimateItems';
import type {
  IEstimateRepository,
  IEstimateSection,
  IEstimateItem,
  IProjectEstimate,
  IClientProjectEstimate,
  IClientEstimateItem,
  ICreateSectionInput,
  IUpdateSectionInput,
  ICreateItemInput,
  IUpdateItemInput,
} from '@/domain/estimates';

const calculateItemTotal = (quantity: string, unitPrice: string): number => {
  return parseFloat(quantity) * parseFloat(unitPrice);
};

const isForeignKeyViolation = (error: unknown): error is Prisma.PrismaClientKnownRequestError =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003';

const assertEstimateItemsNotInActs = async (estimateItemIds: number[], forSection: boolean) => {
  const actNumbers = await getActNumbersForEstimateItems(estimateItemIds);
  if (actNumbers.length === 0) return;

  if (forSection) throw new EstimateSectionDeleteBlockedError(actNumbers);
  throw new EstimateItemDeleteBlockedError(actNumbers);
};

export const estimateRepository: IEstimateRepository = {
  async getProjectIdBySectionId(sectionId: number): Promise<number | null> {
    const row = await dbClient.estimateSection.findUnique({
      where: { id: sectionId },
      select: { projectId: true },
    });

    return row?.projectId ?? null;
  },

  async getProjectIdByItemId(itemId: number): Promise<number | null> {
    const row = await dbClient.estimateItem.findUnique({
      where: { id: itemId },
      select: { section: { select: { projectId: true } } },
    });

    return row?.section.projectId ?? null;
  },

  async getByProjectId(projectId: number): Promise<IProjectEstimate> {
    const project = await dbClient.project.findUnique({
      where: { id: projectId },
      select: { estimateDiscountPercent: true },
    });

    const sections = await dbClient.estimateSection.findMany({
      where: { projectId },
      orderBy: { sortOrder: 'asc' },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    let projectTotal = 0;
    let projectVisibleTotal = 0;
    let projectHiddenTotal = 0;

    const sectionsWithTotals = sections.map((section) => {
      let sectionTotal = 0;
      let sectionVisibleTotal = 0;
      let sectionHiddenTotal = 0;

      const items: IEstimateItem[] = section.items.map((item) => {
        const itemTotal = calculateItemTotal(item.quantity.toString(), item.unitPrice.toString());
        sectionTotal += itemTotal;
        projectTotal += itemTotal;

        if (item.isVisibleToClient) {
          sectionVisibleTotal += itemTotal;
          projectVisibleTotal += itemTotal;
        } else {
          sectionHiddenTotal += itemTotal;
          projectHiddenTotal += itemTotal;
        }

        return {
          id: item.id,
          sectionId: item.sectionId,
          sortOrder: item.sortOrder,
          name: item.name,
          unit: item.unit,
          quantity: item.quantity.toString(),
          unitPrice: item.unitPrice.toString(),
          comment: item.comment,
          status: item.status,
          isVisibleToClient: item.isVisibleToClient,
        };
      });

      return {
        id: section.id,
        projectId: section.projectId,
        name: section.name,
        sortOrder: section.sortOrder,
        items,
        total: sectionTotal,
        visibleTotal: sectionVisibleTotal,
        hiddenTotal: sectionHiddenTotal,
      };
    });

    const discountPercent = project?.estimateDiscountPercent ? parseFloat(project.estimateDiscountPercent.toString()) : null;
    const discountAmount =
      discountPercent !== null && discountPercent > 0 ? Math.round((projectTotal * discountPercent) / 100 * 100) / 100 : 0;
    const visibleDiscountAmount =
      discountPercent !== null && discountPercent > 0 ? Math.round((projectVisibleTotal * discountPercent) / 100 * 100) / 100 : 0;

    return {
      projectId,
      sections: sectionsWithTotals,
      total: projectTotal,
      visibleTotal: projectVisibleTotal,
      hiddenTotal: projectHiddenTotal,
      discountPercent,
      discountAmount,
      totalAfterDiscount: projectTotal - discountAmount,
      visibleTotalAfterDiscount: projectVisibleTotal - visibleDiscountAmount,
    };
  },

  async getClientVisibleByProjectId(projectId: number): Promise<IClientProjectEstimate> {
    const project = await dbClient.project.findUnique({
      where: { id: projectId },
      select: { estimateDiscountPercent: true },
    });

    const sections = await dbClient.estimateSection.findMany({
      where: { projectId },
      orderBy: { sortOrder: 'asc' },
      include: {
        items: {
          where: { isVisibleToClient: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    let projectTotal = 0;

    const sectionsWithTotals = sections
      .filter((section) => section.items.length > 0)
      .map((section) => {
        let sectionTotal = 0;

        const items: IClientEstimateItem[] = section.items.map((item) => {
          const itemTotal = calculateItemTotal(item.quantity.toString(), item.unitPrice.toString());
          sectionTotal += itemTotal;
          projectTotal += itemTotal;

          return {
            id: item.id,
            sectionId: item.sectionId,
            sortOrder: item.sortOrder,
            name: item.name,
            unit: item.unit,
            quantity: item.quantity.toString(),
            unitPrice: item.unitPrice.toString(),
            comment: item.comment,
            status: item.status,
          };
        });

        return {
          id: section.id,
          projectId: section.projectId,
          name: section.name,
          sortOrder: section.sortOrder,
          items,
          total: sectionTotal,
        };
      });

    const discountPercent = project?.estimateDiscountPercent ? parseFloat(project.estimateDiscountPercent.toString()) : null;
    const discountAmount =
      discountPercent !== null && discountPercent > 0 ? Math.round((projectTotal * discountPercent) / 100 * 100) / 100 : 0;

    return {
      projectId,
      sections: sectionsWithTotals,
      total: projectTotal,
      discountPercent,
      discountAmount,
      totalAfterDiscount: projectTotal - discountAmount,
    };
  },

  async createSection(input: ICreateSectionInput): Promise<IEstimateSection> {
    const maxSortOrder = await dbClient.estimateSection.findFirst({
      where: { projectId: input.projectId },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });

    const sortOrder = maxSortOrder ? maxSortOrder.sortOrder + 1 : 0;

    const section = await dbClient.estimateSection.create({
      data: {
        projectId: input.projectId,
        name: input.name,
        sortOrder,
      },
    });

    return {
      id: section.id,
      projectId: section.projectId,
      name: section.name,
      sortOrder: section.sortOrder,
    };
  },

  async updateSection(id: number, input: IUpdateSectionInput): Promise<IEstimateSection> {
    const section = await dbClient.estimateSection.update({
      where: { id },
      data: { name: input.name },
    });

    return {
      id: section.id,
      projectId: section.projectId,
      name: section.name,
      sortOrder: section.sortOrder,
    };
  },

  async deleteSection(id: number): Promise<void> {
    const section = await dbClient.estimateSection.findUnique({
      where: { id },
      select: { items: { select: { id: true } } },
    });

    if (section) {
      const itemIds = section.items.map((item) => item.id);
      await assertEstimateItemsNotInActs(itemIds, true);
    }

    try {
      await dbClient.estimateSection.delete({ where: { id } });
    } catch (error) {
      if (!isForeignKeyViolation(error)) throw error;

      const current = await dbClient.estimateSection.findUnique({
        where: { id },
        select: { items: { select: { id: true } } },
      });
      const itemIds = current?.items.map((item) => item.id) ?? [];
      await assertEstimateItemsNotInActs(itemIds, true);
      throw error;
    }
  },

  async createItem(input: ICreateItemInput): Promise<IEstimateItem> {
    const maxSortOrder = await dbClient.estimateItem.findFirst({
      where: { sectionId: input.sectionId },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });

    const sortOrder = maxSortOrder ? maxSortOrder.sortOrder + 1 : 0;

    const item = await dbClient.estimateItem.create({
      data: {
        sectionId: input.sectionId,
        sortOrder,
        name: input.name,
        unit: input.unit,
        quantity: input.quantity,
        unitPrice: input.unitPrice,
        comment: input.comment || null,
        status: input.status || 'DRAFT',
        isVisibleToClient: input.isVisibleToClient ?? true,
      },
    });

    return {
      id: item.id,
      sectionId: item.sectionId,
      sortOrder: item.sortOrder,
      name: item.name,
      unit: item.unit,
      quantity: item.quantity.toString(),
      unitPrice: item.unitPrice.toString(),
      comment: item.comment,
      status: item.status,
      isVisibleToClient: item.isVisibleToClient,
    };
  },

  async updateItem(id: number, input: IUpdateItemInput): Promise<IEstimateItem> {
    const data: Record<string, unknown> = {};
    
    if (input.name !== undefined) data.name = input.name;
    if (input.unit !== undefined) data.unit = input.unit;
    if (input.quantity !== undefined) data.quantity = input.quantity;
    if (input.unitPrice !== undefined) data.unitPrice = input.unitPrice;
    if (input.comment !== undefined) data.comment = input.comment;
    if (input.status !== undefined) data.status = input.status;
    if (input.isVisibleToClient !== undefined) data.isVisibleToClient = input.isVisibleToClient;

    const item = await dbClient.estimateItem.update({
      where: { id },
      data,
    });

    return {
      id: item.id,
      sectionId: item.sectionId,
      sortOrder: item.sortOrder,
      name: item.name,
      unit: item.unit,
      quantity: item.quantity.toString(),
      unitPrice: item.unitPrice.toString(),
      comment: item.comment,
      status: item.status,
      isVisibleToClient: item.isVisibleToClient,
    };
  },

  async deleteItem(id: number): Promise<void> {
    await assertEstimateItemsNotInActs([id], false);

    try {
      await dbClient.estimateItem.delete({ where: { id } });
    } catch (error) {
      if (!isForeignKeyViolation(error)) throw error;

      await assertEstimateItemsNotInActs([id], false);
      throw error;
    }
  },
};
