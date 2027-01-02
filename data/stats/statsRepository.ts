import { dbClient } from '@/data/shared/dbClient';
import { computeSaldo } from '@/domain/saldo';
import type { IComputeSaldoInput } from '@/domain/saldo';
import {
  computeSaldoAnalytics,
  EXTRA_WORKS_SECTION_NAME,
  type IAdminStats,
  type IAdminStatsCountedLine,
  type IAdminStatsFilters,
  type IAdminStatsProjectOption,
  type IStatsRepository,
} from '@/domain/stats';
import type { Prisma } from '@prisma/client';

const projectLabel = (clientName: string, address: string | null, number: string): string => {
  if (address?.trim()) return `${clientName} — ${address.trim()}`;
  return `${clientName} · ${number}`;
};

const CURRENCY_ORDER = ['BYN', 'USD', 'RUB'] as const;

const pickDefaultCurrency = (
  counts: Map<string, number>
): (typeof CURRENCY_ORDER)[number] => {
  let best: (typeof CURRENCY_ORDER)[number] = 'RUB';
  let bestCount = -1;

  for (const currency of CURRENCY_ORDER) {
    const count = counts.get(currency) ?? 0;
    if (count > bestCount) {
      best = currency;
      bestCount = count;
    }
  }

  return best;
};

const saldoSelect = {
  id: true,
  clientId: true,
  number: true,
  name: true,
  address: true,
  status: true,
  currency: true,
  estimateDiscountPercent: true,
  client: { select: { fullName: true } },
  estimateSections: {
    orderBy: [{ sortOrder: 'asc' as const }, { id: 'asc' as const }],
    select: {
      id: true,
      name: true,
      sortOrder: true,
      items: {
        orderBy: [{ sortOrder: 'asc' as const }, { id: 'asc' as const }],
        select: {
          id: true,
          name: true,
          quantity: true,
          unitPrice: true,
          sortOrder: true,
          actItems: {
            where: { act: { status: 'SIGNED' as const } },
            select: { id: true },
            take: 1,
          },
        },
      },
    },
  },
  extraWorks: {
    orderBy: [{ date: 'desc' as const }, { id: 'desc' as const }],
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
    orderBy: [{ date: 'desc' as const }, { id: 'desc' as const }],
    select: {
      id: true,
      estimateItemId: true,
      extraWorkId: true,
      date: true,
      amount: true,
      comment: true,
    },
  },
} satisfies Prisma.ProjectSelect;

type TProjectSaldoRow = Prisma.ProjectGetPayload<{ select: typeof saldoSelect }>;

const toComputeInput = (project: TProjectSaldoRow): IComputeSaldoInput => ({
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
});

const collectCountedLines = (project: TProjectSaldoRow): IAdminStatsCountedLine[] => {
  const saldo = computeSaldo(toComputeInput(project));
  const clientName = project.client.fullName;
  const label = projectLabel(clientName, project.address, project.number);
  const lines: IAdminStatsCountedLine[] = [];

  for (const section of saldo.estimateSections) {
    for (const line of section.lines) {
      if (!line.done && line.expenses.length === 0) continue;
      lines.push({
        id: line.id,
        name: line.name,
        sectionName: section.name,
        projectId: project.id,
        clientId: project.clientId,
        clientName,
        projectLabel: label,
        done: line.done,
        price: line.price,
        spent: line.spent,
      });
    }
  }

  for (const line of saldo.extraWorks) {
    if (!line.done && line.expenses.length === 0) continue;
    lines.push({
      id: line.id,
      name: line.name,
      sectionName: EXTRA_WORKS_SECTION_NAME,
      projectId: project.id,
      clientId: project.clientId,
      clientName,
      projectLabel: label,
      done: line.done,
      price: line.price,
      spent: line.spent,
    });
  }

  return lines;
};

export const statsRepository: IStatsRepository = {
  async getAdminStats(filters: IAdminStatsFilters, managerId: number): Promise<IAdminStats> {
    const allProjects = await dbClient.project.findMany({
      where: { managerId },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        clientId: true,
        number: true,
        name: true,
        address: true,
        currency: true,
        client: { select: { fullName: true } },
      },
    });

    const currencyCounts = new Map<string, number>();
    for (const project of allProjects) {
      currencyCounts.set(project.currency, (currencyCounts.get(project.currency) ?? 0) + 1);
    }

    const availableCurrencies = CURRENCY_ORDER.filter((currency) => (currencyCounts.get(currency) ?? 0) > 0);

    let selectedCurrency =
      filters.currency && availableCurrencies.includes(filters.currency)
        ? filters.currency
        : availableCurrencies.length > 0
          ? pickDefaultCurrency(currencyCounts)
          : 'RUB';

    if (filters.projectId) {
      const selectedProject = allProjects.find((project) => project.id === filters.projectId);
      if (selectedProject) selectedCurrency = selectedProject.currency;
    }

    const projects: IAdminStatsProjectOption[] = allProjects
      .filter((project) => project.currency === selectedCurrency)
      .map((project) => ({
        id: project.id,
        clientId: project.clientId,
        currency: project.currency,
        label: projectLabel(project.client.fullName, project.address, project.number),
      }));

    const scopedWhere: Prisma.ProjectWhereInput = {
      managerId,
      currency: selectedCurrency,
    };
    if (filters.status) scopedWhere.status = filters.status;
    if (filters.projectId) scopedWhere.id = filters.projectId;

    const scopedProjects = await dbClient.project.findMany({
      where: scopedWhere,
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      select: saldoSelect,
    });

    const lines = scopedProjects.flatMap(collectCountedLines);
    return {
      ...computeSaldoAnalytics(projects, lines),
      availableCurrencies,
      selectedCurrency,
    };
  },
};
