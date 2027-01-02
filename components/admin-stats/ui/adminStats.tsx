import type { IAdminStats } from '@/domain/stats';
import { StatsFilters } from './statsFilters';
import { StatsKpiGrid } from './statsKpiGrid';
import { SectionProfitChart } from './sectionProfitChart';
import { WorksTable } from './worksTable';

interface IAdminStatsProps {
  data: IAdminStats | null;
}

export const AdminStats = ({ data }: IAdminStatsProps) => {
  if (!data) return <div className="text-gray-500">Не удалось загрузить статистику</div>;

  const worksCount = data.sections.reduce((sum, section) => sum + section.worksCount, 0);
  const lossesEmptyText =
    worksCount === 0 ? 'Пока нет данных по работам' : 'Просадок нет — все работы в плюсе';

  return (
    <div className="min-w-0 overflow-x-hidden">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Статистика</h1>
      <StatsFilters
        projects={data.projects}
        availableCurrencies={data.availableCurrencies}
        selectedCurrency={data.selectedCurrency}
      />
      <StatsKpiGrid summary={data.summary} currency={data.selectedCurrency} />
      <SectionProfitChart sections={data.sections} currency={data.selectedCurrency} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 min-w-0">
        <WorksTable
          title="Топ прибыльных работ"
          accent="green"
          rows={data.topProfitable}
          currency={data.selectedCurrency}
          emptyText="Пока нет прибыльных работ по выбранным фильтрам"
        />
        <WorksTable
          title="Где просадка"
          accent="red"
          rows={data.losses}
          currency={data.selectedCurrency}
          emptyText={lossesEmptyText}
        />
      </div>
    </div>
  );
};
