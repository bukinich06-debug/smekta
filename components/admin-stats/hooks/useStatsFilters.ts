'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ProjectCurrency, ProjectStatus } from '@prisma/client';

export interface IStatsFiltersState {
  projectId?: string;
  status?: ProjectStatus;
  currency?: ProjectCurrency;
}

export const useStatsFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const urlProjectId = searchParams.get('projectId') || '';
  const urlStatus = searchParams.get('status') || '';
  const urlCurrency = searchParams.get('currency') || '';

  const [projectId, setProjectId] = useState(urlProjectId);
  const [status, setStatus] = useState(urlStatus);
  const [currency, setCurrency] = useState(urlCurrency);
  const [syncedProjectId, setSyncedProjectId] = useState(urlProjectId);
  const [syncedStatus, setSyncedStatus] = useState(urlStatus);
  const [syncedCurrency, setSyncedCurrency] = useState(urlCurrency);

  if (
    !isPending &&
    (urlProjectId !== syncedProjectId || urlStatus !== syncedStatus || urlCurrency !== syncedCurrency)
  ) {
    setSyncedProjectId(urlProjectId);
    setSyncedStatus(urlStatus);
    setSyncedCurrency(urlCurrency);
    setProjectId(urlProjectId);
    setStatus(urlStatus);
    setCurrency(urlCurrency);
  }

  const updateFilters = (updates: Partial<IStatsFiltersState>) => {
    const params = new URLSearchParams(searchParams.toString());

    const setOrDelete = (key: string, value?: string) => {
      if (value) params.set(key, value);
      else params.delete(key);
    };

    if ('projectId' in updates) setOrDelete('projectId', updates.projectId);
    if ('status' in updates) setOrDelete('status', updates.status);
    if ('currency' in updates) setOrDelete('currency', updates.currency);

    params.delete('dateFrom');
    params.delete('dateTo');

    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  const hasActiveFilters = Boolean(projectId || status);

  return {
    updateFilters,
    isPending,
    projectId,
    setProjectId,
    status,
    setStatus,
    currency,
    setCurrency,
    hasActiveFilters,
  };
};
