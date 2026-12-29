import { NextResponse } from 'next/server';
import { requireSession, requireRole, errorResponse } from '@/app/api/shared/guards';
import { setExtraWorkStatus } from '@/services/extra-works/setExtraWorkStatus';

interface IRouteContext {
  params: Promise<{ projectId: string; extraWorkId: string }>;
}

const ALLOWED = new Set(['PENDING', 'AGREED', 'DONE']);

export const PATCH = async (request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const roleError = requireRole(session, 'ADMIN');
  if (roleError) return roleError;

  const { extraWorkId } = await context.params;
  const id = parseInt(extraWorkId, 10);
  if (isNaN(id)) return errorResponse('Неверный ID допработы', 400);

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return errorResponse('Неверный формат данных', 400);
  }

  const status = body.status;
  if (!status || !ALLOWED.has(status))
    return errorResponse('Статус должен быть Ожидает, Согласовано или Выполнено', 400);

  const result = await setExtraWorkStatus(id, status as 'PENDING' | 'AGREED' | 'DONE', session.user.id);
  if (!result.ok) return errorResponse(result.error || 'Не удалось изменить статус', 400);

  return NextResponse.json({ extraWork: result.data });
};
