import { NextResponse } from 'next/server';
import { requireSession, requireRole, errorResponse } from '@/app/api/shared/guards';
import { createWorkExpense } from '@/services/saldo/createWorkExpense';
import type { ICreateWorkExpenseInput } from '@/domain/saldo';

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

  const body = await request.json();
  const input: ICreateWorkExpenseInput = {
    projectId: id,
    estimateItemId: body.estimateItemId ?? null,
    extraWorkId: body.extraWorkId ?? null,
    date: body.date ? new Date(body.date) : new Date(),
    amount: Number(body.amount),
    comment: body.comment ?? null,
  };

  const result = await createWorkExpense(input, session.user.id);
  if (!result.ok) {
    const status = result.error === 'Проект не найден' ? 404 : 400;
    return errorResponse(result.error || 'Не удалось сохранить трату', status);
  }

  return NextResponse.json({ expense: result.data }, { status: 201 });
};
