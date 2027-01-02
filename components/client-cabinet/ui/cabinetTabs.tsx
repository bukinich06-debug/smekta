'use client';

import type { IClientProjectEstimate } from '@/domain/estimates';
import type { IProjectReceipts } from '@/domain/receipts';
import type { IProjectTz } from '@/domain/project-tz';
import { useClientCabinetTabs } from '../hooks/useClientCabinetTabs';
import { ClientEstimateTab } from '../client-estimate';
import { ClientReceiptsTab } from '../client-receipts';
import { ClientTzTab } from '../client-tz';
import type { IClientProjectExtraWorks } from '@/domain/extra-works';
import type { IClientProjectActs } from '@/domain/acts';
import { ClientExtraWorksTab } from '../client-extra-works';
import { ClientActsTab } from '../client-acts';
import type { IClientProjectFinance } from '@/domain/finance';
import { ClientFinanceTab } from '../client-finance';
import { ClientPhotosTab } from '../client-photos';
import { CurrencyProvider } from '@/components/shared/currency';
import type { TProjectCurrency } from '@/lib/currency';

interface ICabinetTabsProps {
  projectId: number;
  currency: TProjectCurrency;
  estimate: IClientProjectEstimate;
  tz: IProjectTz | null;
  receipts: IProjectReceipts;
  extraWorks: IClientProjectExtraWorks;
  acts: IClientProjectActs;
  finance: IClientProjectFinance | null;
}

export const CabinetTabs = ({
  projectId,
  currency,
  estimate,
  tz,
  receipts,
  extraWorks,
  acts,
  finance,
}: ICabinetTabsProps) => {
  const { activeTab, tabs, setActiveTab } = useClientCabinetTabs();

  const isPlaceholder =
    activeTab !== 'estimate' &&
    activeTab !== 'tz' &&
    activeTab !== 'receipts' &&
    activeTab !== 'extra' &&
    activeTab !== 'acts' &&
    activeTab !== 'finance' &&
    activeTab !== 'photos';

  return (
    <div className="bg-white shadow rounded-lg min-w-0 max-w-full overflow-hidden">
      <div className="border-b border-gray-200 min-w-0">
        <nav className="flex flex-nowrap overflow-x-auto -mb-px">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-4 sm:p-6 min-w-0">
        <CurrencyProvider currency={currency}>
          {activeTab === 'estimate' && <ClientEstimateTab data={estimate} />}
          {activeTab === 'tz' && tz && <ClientTzTab tz={tz} />}
          {activeTab === 'tz' && !tz && (
            <p className="text-gray-500">Данные ТЗ недоступны.</p>
          )}
          {activeTab === 'receipts' && <ClientReceiptsTab data={receipts} />}
          {activeTab === 'extra' && <ClientExtraWorksTab data={extraWorks} />}
          {activeTab === 'acts' && <ClientActsTab data={acts} />}
          {activeTab === 'finance' && finance && <ClientFinanceTab data={finance} />}
          {activeTab === 'finance' && !finance && (
            <p className="text-gray-500">Данные по финансам недоступны.</p>
          )}
          {activeTab === 'photos' && <ClientPhotosTab projectId={projectId} />}
          {isPlaceholder && (
            <div className="text-center text-gray-500 py-8">
              <p className="text-lg">Скоро</p>
            </div>
          )}
        </CurrencyProvider>
      </div>
    </div>
  );
};
