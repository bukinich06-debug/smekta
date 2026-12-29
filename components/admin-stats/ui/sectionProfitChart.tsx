'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { IAdminStatsSectionRow } from '@/domain/stats';
import { formatMargin, formatMoney, formatMoneySigned } from '../helpers/formatMoney';

interface ISectionProfitChartProps {
  sections: IAdminStatsSectionRow[];
}

const formatAxisMoney = (value: number): string =>
  new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 }).format(value);

const chartHeight = (count: number): number => Math.min(Math.max(280, count * 44), 720);

interface ITooltipProps {
  active?: boolean;
  payload?: Array<{ payload: IAdminStatsSectionRow }>;
}

const SectionTooltip = ({ active, payload }: ITooltipProps) => {
  if (!active || !payload?.[0]) return null;
  const row = payload[0].payload;

  return (
    <div className="bg-white border border-gray-200 shadow-lg rounded-md px-3 py-2 text-sm max-w-[240px]">
      <p className="font-semibold text-gray-900 mb-1">{row.name}</p>
      <p className="text-gray-600">Выполнено: {formatMoney(row.earned)}</p>
      <p className="text-gray-600">Потрачено: {formatMoney(row.spent)}</p>
      <p className={row.profit >= 0 ? 'text-green-700' : 'text-red-600'}>
        В кармане: {formatMoneySigned(row.profit)}
      </p>
      <p className="text-gray-600">Маржа: {formatMargin(row.marginPercent)}</p>
    </div>
  );
};

export const SectionProfitChart = ({ sections }: ISectionProfitChartProps) => (
  <div className="bg-white shadow rounded-lg p-4 sm:p-6 mb-6 min-w-0">
    <h2 className="text-lg font-semibold text-gray-900 mb-4">Прибыль и просадки по разделам</h2>

    {sections.length === 0 && (
      <p className="text-sm text-gray-500">
        Пока нет данных по сальдо: подпишите акты или добавьте траты на рабочих на вкладке «Сальдо» в проекте
      </p>
    )}

    {sections.length > 0 && (
      <div className="w-full min-w-0 overflow-x-auto">
        <div className="min-w-[300px]" style={{ height: chartHeight(sections.length) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sections}
              layout="vertical"
              margin={{ top: 8, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={formatAxisMoney} tick={{ fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 10 }}
              />
              <Tooltip content={<SectionTooltip />} />
              <ReferenceLine x={0} stroke="#9ca3af" />
              <Bar dataKey="profit" name="В кармане" radius={[0, 4, 4, 0]}>
                {sections.map((row) => (
                  <Cell
                    key={row.name}
                    fill={row.profit >= 0 ? '#16a34a' : '#dc2626'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    )}
  </div>
);
