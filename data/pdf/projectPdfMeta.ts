import 'server-only';

import type { ProjectCurrency } from '@prisma/client';
import { dbClient } from '@/data/shared/dbClient';

export interface IProjectPdfMeta {
  projectId: number;
  clientName: string;
  address: string | null;
  currency: ProjectCurrency;
}

export const getProjectPdfMeta = async (projectId: number): Promise<IProjectPdfMeta | null> => {
  const project = await dbClient.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      address: true,
      currency: true,
      client: { select: { fullName: true } },
    },
  });

  if (!project) return null;

  return {
    projectId: project.id,
    clientName: project.client.fullName,
    address: project.address || null,
    currency: project.currency,
  };
};
