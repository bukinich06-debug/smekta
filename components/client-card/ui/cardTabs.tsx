'use client';

import { useCardTabs } from '../hooks/useCardTabs';
import { EstimateTab } from '@/components/estimate-tab';
import { ReceiptsTab } from '@/components/receipts-tab';
import { AdminTzTab } from '@/components/tz-tab';
import { ExtraWorksTab } from '@/components/extra-works-tab';
import { ActsTab } from '@/components/acts-tab';
import { FinanceTab } from '@/components/finance-tab';
import { AdminPhotosTab } from '@/components/photos-tab';
import { SaldoTab } from '@/components/saldo-tab';
import { CurrencyProvider } from '@/components/shared/currency';
import type { TProjectCurrency } from '@/lib/currency';

interface ICardTabsProps {
  projectId: number;
  currency: TProjectCurrency;
}

export const CardTabs = ({ projectId, currency }: ICardTabsProps) => {
  const { activeTab, tabs, setActiveTab } = useCardTabs();

  const isPlaceholder =
    activeTab !== 'estimate' &&
    activeTab !== 'tz' &&
    activeTab !== 'saldo' &&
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
          {activeTab === 'estimate' && <EstimateTab projectId={projectId} currency={currency} />}
          {activeTab === 'tz' && <AdminTzTab projectId={projectId} />}
          {activeTab === 'saldo' && <SaldoTab projectId={projectId} currency={currency} />}
          {activeTab === 'receipts' && <ReceiptsTab projectId={projectId} currency={currency} />}
          {activeTab === 'extra' && <ExtraWorksTab projectId={projectId} currency={currency} />}
          {activeTab === 'acts' && <ActsTab projectId={projectId} currency={currency} />}
          {activeTab === 'finance' && <FinanceTab projectId={projectId} currency={currency} />}
          {activeTab === 'photos' && <AdminPhotosTab projectId={projectId} />}
          {isPlaceholder && (
            <div className="text-center text-gray-500 py-8">
              <p className="text-lg">Содержимое вкладки будет реализовано позднее</p>
            </div>
          )}
        </CurrencyProvider>
      </div>
    </div>
  );
};
