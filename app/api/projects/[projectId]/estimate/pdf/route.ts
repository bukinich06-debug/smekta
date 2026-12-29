import { NextResponse } from 'next/server';
import { requireSession, errorResponse } from '@/app/api/shared/guards';
import { pdfResponse } from '@/app/api/shared/pdfResponse';
import { getEstimatePdf } from '@/services/pdf/getEstimatePdf';

interface IRouteContext {
  params: Promise<{ projectId: string }>;
}

export const GET = async (_request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const { projectId } = await context.params;
  const id = parseInt(projectId, 10);
  if (isNaN(id)) return errorResponse('Неверный ID проекта', 400);

  const result = await getEstimatePdf(id, session.user);
  if (!result.ok || !result.data || !result.filename)
    return errorResponse(result.error || 'Не удалось сформировать PDF', result.status || 500);

  return pdfResponse(result.data, result.filename);
};
