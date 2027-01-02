import 'server-only';

import { dbClient } from '@/data/shared/dbClient';

export interface IAdminUser {
  id: number;
  name: string;
}

export const listAdmins = async (userId: number): Promise<IAdminUser[]> => {
  const admin = await dbClient.user.findFirst({
    where: {
      id: userId,
      role: 'ADMIN',
      isActive: true,
    },
    select: {
      id: true,
      name: true,
    },
  });

  return admin ? [admin] : [];
};
