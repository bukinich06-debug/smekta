import { NextResponse } from 'next/server';
import { requireSession, requireRole, errorResponse } from '@/app/api/shared/guards';
import { commitEstimateImport } from '@/services/estimate-import/commitEstimateImport';
import type { IEstimateImportCommitInput } from '@/domain/estimate-import';

interface IRouteContext {
  params: Promise<{ projectId: string }>;
}

export const POST = async (request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const roleError = requireRole(session, 'ADMIN');
  if (roleError) return roleError;

  const { projectId } = await context.params;
  const id = parseInt(projectId, 10);
  if (isNaN(id)) return errorResponse('Неверный ID проекта', 400);

  try {
    const body = await request.json();
    const input: IEstimateImportCommitInput = body;

    const result = await commitEstimateImport(id, session.user.id, input);

    if (!result.ok) {
      return errorResponse(result.error || 'Ошибка при сохранении сметы', 400);
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(`Ошибка при сохранении сметы: ${error.message}`, 500);
    }

    return errorResponse('Ошибка при сохранении сметы', 500);
  }
};
