import { dbClient } from '@/data/shared/dbClient';
import { computeSummaryFromProject, projectFinanceQueryInclude } from '@/data/finance';
import type {
  IClientRepository,
  IClientListItem,
  IClientWithProject,
  ICreateClientInput,
  IClientListFilters,
  IClientCardDetails,
  IUpdateClientCardInput,
  IClientInviteInfo,
  IProjectManager,
} from '@/domain/clients';
import { Prisma } from '@prisma/client';

const projectCardInclude = {
  ...projectFinanceQueryInclude,
  manager: {
    select: {
      name: true,
      phone: true,
      email: true,
    },
  },
};

const projectCardIncludeBasic = {
  manager: {
    select: {
      name: true,
      phone: true,
      email: true,
    },
  },
};

const mapProjectManager = (
  manager: { name: string; phone: string | null; email: string } | null | undefined
): IProjectManager | null => {
  if (!manager) return null;

  return {
    name: manager.name,
    phone: manager.phone,
    email: manager.email,
  };
};

export const clientRepository: IClientRepository = {
  async isManager(userId: number, scope: { projectId?: number; clientId?: number }): Promise<boolean> {
    if (!scope.projectId && !scope.clientId) return false;

    const row = await dbClient.project.findFirst({
      where: {
        managerId: userId,
        ...(scope.projectId ? { id: scope.projectId } : {}),
        ...(scope.clientId ? { clientId: scope.clientId } : {}),
      },
      select: { id: true },
    });

    return !!row;
  },

  async list(filters: IClientListFilters, managerId: number): Promise<IClientListItem[]> {
    const projectMatch: Prisma.ProjectWhereInput = { managerId };
    if (filters.status) projectMatch.status = filters.status;

    const where: Prisma.ClientWhereInput = {
      projects: { some: projectMatch },
    };

    if (filters.search) {
      where.OR = [
        { fullName: { contains: filters.search, mode: 'insensitive' } },
        { projects: { some: { ...projectMatch, address: { contains: filters.search, mode: 'insensitive' } } } },
        { projects: { some: { ...projectMatch, number: { contains: filters.search, mode: 'insensitive' } } } },
        { projects: { some: { ...projectMatch, name: { contains: filters.search, mode: 'insensitive' } } } },
      ];
    }

    const clients = await dbClient.client.findMany({
      where,
      include: {
        projects: {
          where: { managerId },
          take: 1,
          orderBy: { updatedAt: 'desc' },
          include: projectFinanceQueryInclude,
        },
      },
    });

    const items: IClientListItem[] = clients.map((client) => {
      const project = client.projects[0] || null;

      const finance = project ? computeSummaryFromProject(project) : null;

      return {
        id: client.id,
        fullName: client.fullName,
        address: project?.address || '',
        projectStatus: project?.status || null,
        estimateTotal: finance?.estimateTotal ?? 0,
        receivedTotal: finance?.receivedTotal ?? 0,
        masteredTotal: finance?.masteredTotal ?? 0,
        balanceOnHand: finance?.balanceOnHand ?? 0,
        dueNow: finance?.dueNow ?? 0,
        startDate: project?.startDate || null,
        updatedAt: project?.updatedAt || null,
      };
    });

    if (filters.sortBy) {
      const order = filters.sortOrder === 'desc' ? -1 : 1;
      items.sort((a, b) => {
        const aVal = a[filters.sortBy!];
        const bVal = b[filters.sortBy!];

        if (aVal === null || aVal === undefined) return 1 * order;
        if (bVal === null || bVal === undefined) return -1 * order;

        if (aVal instanceof Date && bVal instanceof Date) {
          return (aVal.getTime() - bVal.getTime()) * order;
        }

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return aVal.localeCompare(bVal, 'ru') * order;
        }

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return (aVal - bVal) * order;
        }

        return 0;
      });
    }

    return items;
  },

  async getCabinetByUserId(userId: number): Promise<IClientCardDetails | null> {
    const client = await dbClient.client.findFirst({
      where: { userId },
      include: {
        projects: {
          take: 1,
          orderBy: { updatedAt: 'desc' },
          include: projectCardInclude,
        },
      },
    });

    if (!client) return null;

    const project = client.projects[0] || null;
    const finance = project ? computeSummaryFromProject(project, true) : null;

    return {
      id: client.id,
      fullName: client.fullName,
      phone: client.phone,
      email: client.email,
      userId: client.userId,
      inviteToken: client.inviteToken,
      userEmail: null,
      manager: mapProjectManager(project?.manager),
      project: project
        ? {
            id: project.id,
            clientId: project.clientId,
            number: project.number,
            name: project.name,
            address: project.address,
            status: project.status,
            startDate: project.startDate,
            managerId: project.managerId,
            updatedAt: project.updatedAt,
          }
        : null,
      estimateBase: finance?.estimateBase ?? 0,
      estimateDiscountPercent: finance?.estimateDiscountPercent ?? null,
      estimateDiscount: finance?.estimateDiscount ?? 0,
      estimateDiscounted: finance?.estimateDiscounted ?? 0,
      extraWorksTotal: finance?.extraWorksTotal ?? 0,
      estimateTotal: finance?.estimateTotal ?? 0,
      receivedTotal: finance?.receivedTotal ?? 0,
      masteredTotal: finance?.masteredTotal ?? 0,
      balanceOnHand: finance?.balanceOnHand ?? 0,
      dueNow: finance?.dueNow ?? 0,
      stillNeededForWorks: finance?.stillNeededForWorks ?? 0,
    };
  },

  async getById(id: number): Promise<IClientWithProject | null> {
    const client = await dbClient.client.findUnique({
      where: { id },
      include: {
        projects: {
          take: 1,
          orderBy: { updatedAt: 'desc' },
        },
      },
    });

    if (!client) return null;

    return {
      id: client.id,
      fullName: client.fullName,
      phone: client.phone,
      email: client.email,
      userId: client.userId,
      inviteToken: client.inviteToken,
      project: client.projects[0]
        ? {
            id: client.projects[0].id,
            clientId: client.projects[0].clientId,
            number: client.projects[0].number,
            name: client.projects[0].name,
            address: client.projects[0].address,
            status: client.projects[0].status,
            startDate: client.projects[0].startDate,
            managerId: client.projects[0].managerId,
            updatedAt: client.projects[0].updatedAt,
          }
        : null,
    };
  },

  async create(input: ICreateClientInput, managerId: number): Promise<IClientWithProject> {
    const client = await dbClient.client.create({
      data: {
        fullName: input.fullName,
        phone: input.phone || null,
        email: input.email || null,
        projects: {
          create: {
            number: '',
            name: input.projectName,
            address: input.address || '',
            status: input.projectStatus,
            startDate: input.startDate,
            managerId,
          },
        },
      },
      include: {
        projects: true,
      },
    });

    const project = client.projects[0];

    await dbClient.project.update({
      where: { id: project.id },
      data: { number: project.id.toString() },
    });

    return {
      id: client.id,
      fullName: client.fullName,
      phone: client.phone,
      email: client.email,
      userId: client.userId,
      inviteToken: client.inviteToken,
      project: {
        id: project.id,
        clientId: project.clientId,
        number: project.id.toString(),
        name: project.name,
        address: project.address,
        status: project.status,
        startDate: project.startDate,
        managerId: project.managerId,
        updatedAt: project.updatedAt,
      },
    };
  },

  async getCardDetails(id: number): Promise<IClientCardDetails | null> {
    const client = await dbClient.client.findUnique({
      where: { id },
      include: {
        user: true,
        projects: {
          take: 1,
          orderBy: { updatedAt: 'desc' },
          include: projectCardIncludeBasic,
        },
      },
    });

    if (!client) return null;

    const project = client.projects[0] || null;

    return {
      id: client.id,
      fullName: client.fullName,
      phone: client.phone,
      email: client.email,
      userId: client.userId,
      inviteToken: client.inviteToken,
      userEmail: client.user?.email || null,
      manager: mapProjectManager(project?.manager),
      project: project
        ? {
            id: project.id,
            clientId: project.clientId,
            number: project.number,
            name: project.name,
            address: project.address,
            status: project.status,
            startDate: project.startDate,
            managerId: project.managerId,
            updatedAt: project.updatedAt,
          }
        : null,
      estimateBase: null,
      estimateDiscountPercent: null,
      estimateDiscount: null,
      estimateDiscounted: null,
      extraWorksTotal: null,
      estimateTotal: null,
      receivedTotal: null,
      masteredTotal: null,
      balanceOnHand: null,
      dueNow: null,
      stillNeededForWorks: null,
    };
  },

  async updateCard(
    clientId: number,
    projectId: number,
    input: IUpdateClientCardInput
  ): Promise<void> {
    await dbClient.$transaction([
      dbClient.client.update({
        where: { id: clientId },
        data: {
          fullName: input.fullName,
          phone: input.phone.trim() || null,
          email: input.email.trim() || null,
        },
      }),
      dbClient.project.update({
        where: { id: projectId },
        data: {
          name: input.projectName,
          address: input.address.trim(),
          status: input.projectStatus,
          startDate: input.startDate,
        },
      }),
    ]);
  },

  async generateInviteToken(clientId: number, token: string): Promise<void> {
    await dbClient.client.update({
      where: { id: clientId },
      data: { inviteToken: token },
    });
  },

  async getByInviteToken(token: string): Promise<IClientInviteInfo | null> {
    const client = await dbClient.client.findUnique({
      where: { inviteToken: token },
      include: {
        projects: {
          take: 1,
          orderBy: { updatedAt: 'desc' },
        },
      },
    });

    if (!client) return null;

    const project = client.projects[0] || null;

    return {
      id: client.id,
      fullName: client.fullName,
      projectNumber: project?.number || null,
      projectName: project?.name || null,
      projectAddress: project?.address || null,
    };
  },

  async getClientIdByUserId(userId: number): Promise<number | null> {
    const client = await dbClient.client.findFirst({
      where: { userId },
      select: { id: true },
    });

    return client?.id ?? null;
  },

  async acceptInvite(token: string, userId: number): Promise<boolean> {
    const result = await dbClient.client.updateMany({
      where: {
        inviteToken: token,
        userId: null,
      },
      data: {
        userId,
        inviteToken: null,
      },
    });

    return result.count > 0;
  },

  async disconnectLinkedUser(clientId: number): Promise<boolean> {
    const result = await dbClient.client.updateMany({
      where: {
        id: clientId,
        userId: { not: null },
      },
      data: {
        userId: null,
        inviteToken: null,
      },
    });

    return result.count > 0;
  },

  async getClientProjectId(userId: number): Promise<number | null> {
    const client = await dbClient.client.findFirst({
      where: { userId },
      select: {
        projects: {
          take: 1,
          orderBy: { updatedAt: 'desc' },
          select: { id: true },
        },
      },
    });
    return client?.projects[0]?.id ?? null;
  },
};
