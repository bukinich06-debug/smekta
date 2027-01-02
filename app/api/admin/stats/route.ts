import { NextResponse } from 'next/server';
import type { ProjectCurrency, ProjectStatus } from '@prisma/client';
import { requireSession, requireRole, errorResponse } from '@/app/api/shared/guards';
import { getAdminStats } from '@/services/stats/getAdminStats';
import type { IAdminStatsFilters } from '@/domain/stats';
import { isValidProjectCurrency } from '@/lib/currency';

const STATUSES = new Set(['PLANNING', 'IN_PROGRESS', 'PAUSED', 'COMPLETED']);

export const GET = async (request: Request) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const roleError = requireRole(session, 'ADMIN');
  if (roleError) return roleError;

  const url = new URL(request.url);
  const projectIdRaw = url.searchParams.get('projectId');
  const statusRaw = url.searchParams.get('status');
  const currencyRaw = url.searchParams.get('currency');

  const filters: IAdminStatsFilters = {};

  if (projectIdRaw) {
    const projectId = parseInt(projectIdRaw, 10);
    if (Number.isNaN(projectId)) return errorResponse('Неверный ID проекта', 400);
    filters.projectId = projectId;
  }

  if (statusRaw) {
    if (!STATUSES.has(statusRaw)) return errorResponse('Неверный статус проекта', 400);
    filters.status = statusRaw as ProjectStatus;
  }

  if (currencyRaw) {
    if (!isValidProjectCurrency(currencyRaw)) return errorResponse('Неверная валюта', 400);
    filters.currency = currencyRaw as ProjectCurrency;
  }

  const result = await getAdminStats(filters, session.user.id);
  if (!result.ok) return errorResponse(result.error || 'Не удалось загрузить статистику', 400);

  return NextResponse.json(result.data);
};
