import { NextResponse } from 'next/server';
import { requireSession, requireRole, errorResponse } from '@/app/api/shared/guards';
import { setEstimateDiscount } from '@/services/estimate/setEstimateDiscount';

interface IRouteContext {
  params: Promise<{ projectId: string }>;
}

export const PATCH = async (request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const roleError = requireRole(session, 'ADMIN');
  if (roleError) return roleError;

  const { projectId } = await context.params;
  const id = parseInt(projectId, 10);
  if (isNaN(id)) return errorResponse('Неверный ID проекта', 400);

  try {
    const body = await request.json();
    const { discountPercent } = body;

    if (discountPercent !== null && discountPercent !== undefined) {
      const percent = typeof discountPercent === 'string' ? parseFloat(discountPercent) : discountPercent;
      if (isNaN(percent)) {
        return errorResponse('Скидка должна быть числом', 400);
      }
      const result = await setEstimateDiscount(id, session.user.id, percent);
      if (!result.ok) {
        return errorResponse(result.error || 'Ошибка при сохранении скидки', 400);
      }
    } else {
      const result = await setEstimateDiscount(id, session.user.id, null);
      if (!result.ok) {
        return errorResponse(result.error || 'Ошибка при сохранении скидки', 400);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(`Ошибка при обработке запроса: ${error.message}`, 500);
    }
    return errorResponse('Ошибка при обработке запроса', 500);
  }
};
