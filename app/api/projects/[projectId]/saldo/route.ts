import { NextResponse } from 'next/server';
import { requireSession, requireRole, errorResponse } from '@/app/api/shared/guards';
import { getProjectSaldo } from '@/services/saldo/getProjectSaldo';

interface IRouteContext {
  params: Promise<{ projectId: string }>;
}

export const GET = async (_request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const roleError = requireRole(session, 'ADMIN');
  if (roleError) return roleError;

  const { projectId } = await context.params;
  const id = parseInt(projectId, 10);
  if (isNaN(id)) return errorResponse('Неверный ID проекта', 400);

  const result = await getProjectSaldo(id, session.user.id);
  if (!result.ok)
    return errorResponse(result.error || 'Не удалось загрузить сальдо', result.error === 'Проект не найден' ? 404 : 403);

  return NextResponse.json(result.data);
};
