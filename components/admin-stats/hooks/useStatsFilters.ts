'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ProjectStatus } from '@prisma/client';

export interface IStatsFiltersState {
  projectId?: string;
  status?: ProjectStatus;
}

export const useStatsFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const urlProjectId = searchParams.get('projectId') || '';
  const urlStatus = searchParams.get('status') || '';

  const [projectId, setProjectId] = useState(urlProjectId);
  const [status, setStatus] = useState(urlStatus);
  const [syncedProjectId, setSyncedProjectId] = useState(urlProjectId);
  const [syncedStatus, setSyncedStatus] = useState(urlStatus);

  if (!isPending && (urlProjectId !== syncedProjectId || urlStatus !== syncedStatus)) {
    setSyncedProjectId(urlProjectId);
    setSyncedStatus(urlStatus);
    setProjectId(urlProjectId);
    setStatus(urlStatus);
  }

  const updateFilters = (updates: Partial<IStatsFiltersState>) => {
    const params = new URLSearchParams(searchParams.toString());

    const setOrDelete = (key: string, value?: string) => {
      if (value) params.set(key, value);
      else params.delete(key);
    };

    if ('projectId' in updates) setOrDelete('projectId', updates.projectId);
    if ('status' in updates) setOrDelete('status', updates.status);

    // Drop legacy date filters if present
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
    hasActiveFilters,
  };
};
