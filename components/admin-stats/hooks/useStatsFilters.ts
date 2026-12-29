'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ProjectStatus } from '@prisma/client';

export interface IStatsFiltersState {
  status?: ProjectStatus;
  dateFrom?: string;
  dateTo?: string;
}

export const useStatsFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const filters: IStatsFiltersState = {
    status: (searchParams.get('status') as ProjectStatus) || undefined,
    dateFrom: searchParams.get('dateFrom') || undefined,
    dateTo: searchParams.get('dateTo') || undefined,
  };

  const urlStatus = filters.status || '';
  const urlDateFrom = filters.dateFrom || '';
  const urlDateTo = filters.dateTo || '';
  const [status, setStatus] = useState(urlStatus);
  const [dateFrom, setDateFrom] = useState(urlDateFrom);
  const [dateTo, setDateTo] = useState(urlDateTo);
  const [syncedStatus, setSyncedStatus] = useState(urlStatus);
  const [syncedDateFrom, setSyncedDateFrom] = useState(urlDateFrom);
  const [syncedDateTo, setSyncedDateTo] = useState(urlDateTo);

  if (
    !isPending &&
    (urlStatus !== syncedStatus || urlDateFrom !== syncedDateFrom || urlDateTo !== syncedDateTo)
  ) {
    setSyncedStatus(urlStatus);
    setSyncedDateFrom(urlDateFrom);
    setSyncedDateTo(urlDateTo);
    setStatus(urlStatus);
    setDateFrom(urlDateFrom);
    setDateTo(urlDateTo);
  }

  const updateFilters = (updates: Partial<IStatsFiltersState>) => {
    const params = new URLSearchParams(searchParams.toString());

    const setOrDelete = (key: string, value?: string) => {
      if (value) params.set(key, value);
      else params.delete(key);
    };

    if ('status' in updates) setOrDelete('status', updates.status);
    if ('dateFrom' in updates) setOrDelete('dateFrom', updates.dateFrom);
    if ('dateTo' in updates) setOrDelete('dateTo', updates.dateTo);

    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  return {
    filters,
    updateFilters,
    isPending,
    status,
    setStatus,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
  };
};
