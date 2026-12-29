'use client';

import type { ProjectStatus } from '@prisma/client';
import type { IAdminStatsProjectOption } from '@/domain/stats';
import { useStatsFilters } from '../hooks/useStatsFilters';

interface IStatsFiltersProps {
  projects: IAdminStatsProjectOption[];
}

export const StatsFilters = ({ projects }: IStatsFiltersProps) => {
  const {
    updateFilters,
    isPending,
    projectId,
    setProjectId,
    status,
    setStatus,
    hasActiveFilters,
  } = useStatsFilters();

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setProjectId(value);
    updateFilters({ projectId: value || undefined });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as ProjectStatus | '';
    setStatus(value);
    updateFilters({ status: value || undefined });
  };

  const handleReset = () => {
    setProjectId('');
    setStatus('');
    updateFilters({ projectId: undefined, status: undefined });
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 mb-6 min-w-0">
      <div className="flex flex-col lg:flex-row gap-4 lg:items-end">
        <div className="w-full lg:min-w-0 lg:flex-1">
          <label htmlFor="stats-project" className="block text-sm font-medium text-gray-700 mb-1">
            Проект
          </label>
          <select
            id="stats-project"
            value={projectId}
            onChange={handleProjectChange}
            disabled={isPending}
            className="w-full max-w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
          >
            <option value="">Все проекты</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.label}</option>
            ))}
          </select>
        </div>

        <div className="w-full lg:w-48 shrink-0">
          <label htmlFor="stats-status" className="block text-sm font-medium text-gray-700 mb-1">
            Статус проекта
          </label>
          <select
            id="stats-status"
            value={status}
            onChange={handleStatusChange}
            disabled={isPending}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
          >
            <option value="">Все статусы</option>
            <option value="PLANNING">Планирование</option>
            <option value="IN_PROGRESS">В работе</option>
            <option value="PAUSED">Приостановлен</option>
            <option value="COMPLETED">Завершён</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            disabled={isPending}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 shrink-0"
          >
            {isPending ? 'Обновление...' : 'Сбросить'}
          </button>
        )}

        {isPending && !hasActiveFilters && (
          <p className="text-sm text-gray-500 shrink-0 py-2">Обновление...</p>
        )}
      </div>
    </div>
  );
};
