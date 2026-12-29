'use client';

import type { IClientProjectFinance } from '@/domain/finance';
import { ClientFinanceSummary } from './clientFinanceSummary';
import { ClientInflowsList } from './clientInflowsList';

interface IClientFinanceTabProps {
  data: IClientProjectFinance;
}

export const ClientFinanceTab = ({ data }: IClientFinanceTabProps) => (
  <div className="min-w-0 overflow-x-hidden">
    <ClientFinanceSummary summary={data.summary} />
    <ClientInflowsList inflows={data.inflows} />
  </div>
);
