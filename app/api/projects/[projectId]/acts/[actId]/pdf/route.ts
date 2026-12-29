import { NextResponse } from 'next/server';
import { requireSession, errorResponse } from '@/app/api/shared/guards';
import { pdfResponse } from '@/app/api/shared/pdfResponse';
import { getActPdf } from '@/services/pdf/getActPdf';

interface IRouteContext {
  params: Promise<{ projectId: string; actId: string }>;
}

export const GET = async (_request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const { projectId, actId } = await context.params;
  const projectIdNum = parseInt(projectId, 10);
  const actIdNum = parseInt(actId, 10);
  if (isNaN(projectIdNum)) return errorResponse('Неверный ID проекта', 400);
  if (isNaN(actIdNum)) return errorResponse('Неверный ID акта', 400);

  const result = await getActPdf(projectIdNum, actIdNum, session.user);
  if (!result.ok || !result.data || !result.filename)
    return errorResponse(result.error || 'Не удалось сформировать PDF', result.status || 500);

  return pdfResponse(result.data, result.filename);
};
