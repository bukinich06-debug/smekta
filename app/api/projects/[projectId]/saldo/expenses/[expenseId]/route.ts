import { NextResponse } from 'next/server';
import { requireSession, requireRole, errorResponse } from '@/app/api/shared/guards';
import { updateWorkExpense } from '@/services/saldo/updateWorkExpense';
import { deleteWorkExpense } from '@/services/saldo/deleteWorkExpense';
import type { IUpdateWorkExpenseInput } from '@/domain/saldo';

interface IRouteContext {
  params: Promise<{ projectId: string; expenseId: string }>;
}

export const PATCH = async (request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const roleError = requireRole(session, 'ADMIN');
  if (roleError) return roleError;

  const { projectId, expenseId } = await context.params;
  const projectIdNum = parseInt(projectId, 10);
  const id = parseInt(expenseId, 10);
  if (isNaN(projectIdNum)) return errorResponse('Неверный ID проекта', 400);
  if (isNaN(id)) return errorResponse('Неверный ID траты', 400);

  const body = await request.json();
  const input: IUpdateWorkExpenseInput = {
    date: body.date ? new Date(body.date) : undefined,
    amount: body.amount !== undefined ? Number(body.amount) : undefined,
    comment: body.comment,
  };

  const result = await updateWorkExpense(id, projectIdNum, input, session.user.id);
  if (!result.ok) {
    const status =
      result.error === 'Трата не найдена' || result.error === 'Проект не найден' ? 404 : 400;
    return errorResponse(result.error || 'Не удалось обновить трату', status);
  }

  return NextResponse.json({ expense: result.data });
};

export const DELETE = async (_request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const roleError = requireRole(session, 'ADMIN');
  if (roleError) return roleError;

  const { projectId, expenseId } = await context.params;
  const projectIdNum = parseInt(projectId, 10);
  const id = parseInt(expenseId, 10);
  if (isNaN(projectIdNum)) return errorResponse('Неверный ID проекта', 400);
  if (isNaN(id)) return errorResponse('Неверный ID траты', 400);

  const result = await deleteWorkExpense(id, projectIdNum, session.user.id);
  if (!result.ok) {
    const status =
      result.error === 'Трата не найдена' || result.error === 'Проект не найден' ? 404 : 400;
    return errorResponse(result.error || 'Не удалось удалить трату', status);
  }

  return new Response(null, { status: 204 });
};
