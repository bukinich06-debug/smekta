import { redirect } from 'next/navigation';
import type { ProjectStatus } from '@prisma/client';
import { AdminPageWrapper } from '@/components/admin-page-wrapper';
import { AdminStats } from '@/components/admin-stats';
import { getSession } from '@/services/auth/getSession';
import { getAdminStats } from '@/services/stats/getAdminStats';

interface IPageProps {
  searchParams: Promise<{
    projectId?: string;
    status?: ProjectStatus;
  }>;
}

const parseProjectId = (value?: string): number | undefined => {
  if (!value) return undefined;
  const id = parseInt(value, 10);
  return Number.isNaN(id) ? undefined : id;
};

const AdminStatsPage = async ({ searchParams }: IPageProps) => {
  const session = await getSession();

  if (!session) redirect('/login');
  if (session.user.role !== 'ADMIN') redirect('/client');

  const params = await searchParams;

  const result = await getAdminStats(
    {
      projectId: parseProjectId(params.projectId),
      status: params.status,
    },
    session.user.id
  );

  const data = result.ok && result.data ? result.data : null;

  return (
    <AdminPageWrapper userName={session.user.name}>
      <AdminStats data={data} />
    </AdminPageWrapper>
  );
};

export default AdminStatsPage;
