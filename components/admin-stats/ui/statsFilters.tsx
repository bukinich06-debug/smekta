'use client';

import type { ProjectCurrency, ProjectStatus } from '@prisma/client';
import type { IAdminStatsProjectOption } from '@/domain/stats';
import { PROJECT_CURRENCIES, getCurrencySymbol } from '@/lib/currency';
import { useStatsFilters } from '../hooks/useStatsFilters';

interface IStatsFiltersProps {
  projects: IAdminStatsProjectOption[];
  availableCurrencies: ProjectCurrency[];
  selectedCurrency: ProjectCurrency;
}

export const StatsFilters = ({
  projects,
  availableCurrencies,
  selectedCurrency,
}: IStatsFiltersProps) => {
  const {
    updateFilters,
    isPending,
    projectId,
    setProjectId,
    status,
    setStatus,
    setCurrency,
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

  const handleCurrencyChange = (value: ProjectCurrency) => {
    setCurrency(value);
    setProjectId('');
    updateFilters({ currency: value, projectId: undefined });
  };

  const handleReset = () => {
    setProjectId('');
    setStatus('');
    updateFilters({ projectId: undefined, status: undefined });
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 mb-6 min-w-0 space-y-4">
      {availableCurrencies.length > 1 && (
        <div>
          <p className="block text-sm font-medium text-gray-700 mb-2">Валюта</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Валюта статистики">
            {availableCurrencies.map((currency) => {
              const selected = selectedCurrency === currency;
              const option = PROJECT_CURRENCIES.find((item) => item.value === currency);
              return (
                <button
                  key={currency}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-pressed={selected}
                  disabled={isPending}
                  onClick={() => handleCurrencyChange(currency)}
                  className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors disabled:opacity-50 ${
                    selected
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-blue-300'
                  }`}
                >
                  {option?.shortLabel || getCurrencySymbol(currency)}
                </button>
              );
            })}
          </div>
          {isPending && <p className="mt-2 text-sm text-gray-500">Обновление...</p>}
        </div>
      )}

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
            <option value="">Все проекты ({getCurrencySymbol(selectedCurrency)})</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.label}
              </option>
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

        {isPending && !hasActiveFilters && availableCurrencies.length <= 1 && (
          <p className="text-sm text-gray-500 shrink-0 py-2">Обновление...</p>
        )}
      </div>
    </div>
  );
};
