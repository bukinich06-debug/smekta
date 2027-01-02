'use client';

import type { IClientProjectEstimate } from '@/domain/estimates';
import { useFormatMoney } from '@/components/shared/currency';
import { ClientEstimateSection } from './clientEstimateSection';
import { useCollapsedSections } from '@/components/shared/hooks/useCollapsedSections';
import { usePdfDownload } from '@/components/shared/hooks/usePdfDownload';

interface IClientEstimateTabProps {
  data: IClientProjectEstimate;
}

export const ClientEstimateTab = ({ data }: IClientEstimateTabProps) => {
  const formatMoney = useFormatMoney(0);
  const {
    isCollapsed,
    toggleSection,
    collapseAll,
    expandAll,
    allCollapsed,
  } = useCollapsedSections(data.projectId);
  const pdf = usePdfDownload();

  return (
    <div className="min-w-0 overflow-x-hidden">
      {pdf.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {pdf.error}
          <button type="button" onClick={pdf.clearError} className="ml-2 text-red-900 font-bold">×</button>
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-2 mb-6 min-w-0">
        <h2 className="text-xl font-semibold text-gray-900 min-w-0">Смета проекта</h2>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            disabled={pdf.isDownloading('estimate')}
            onClick={() =>
              pdf.downloadPdf(
                'estimate',
                `/api/projects/${data.projectId}/estimate/pdf`,
                `smeta-project-${data.projectId}.pdf`
              )
            }
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {pdf.isDownloading('estimate') ? 'Скачивание...' : 'Скачать PDF'}
          </button>
          {data.sections.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const sectionIds = data.sections.map((s) => s.id);
                if (allCollapsed(sectionIds)) expandAll();
                else collapseAll(sectionIds);
              }}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              {allCollapsed(data.sections.map((s) => s.id)) ? 'Развернуть все' : 'Свернуть все'}
            </button>
          )}
        </div>
      </div>

      {data.sections.length === 0 && (
        <div className="text-center text-gray-500 py-12">
          <p>Пока нет позиций, доступных для просмотра.</p>
        </div>
      )}

      {data.sections.map((section) => (
        <ClientEstimateSection
          key={section.id}
          section={section}
          isCollapsed={isCollapsed(section.id)}
          onToggleCollapse={() => toggleSection(section.id)}
        />
      ))}

      {data.sections.length > 0 && (
        <div className="mt-6 space-y-2">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex justify-between items-center gap-2 min-w-0">
              <span className="text-lg font-semibold text-gray-900">Итого:</span>
              <span className="text-xl font-bold text-blue-600 break-words">{formatMoney(data.total)}</span>
            </div>
          </div>

          {data.discountPercent && data.discountPercent > 0 && (
            <>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex justify-between items-center gap-2 min-w-0">
                  <span className="text-base font-medium text-gray-900">
                    Скидка {data.discountPercent}%:
                  </span>
                  <span className="text-lg font-bold text-green-600 break-words">−{formatMoney(data.discountAmount)}</span>
                </div>
              </div>

              <div className="bg-blue-100 border border-blue-300 rounded-lg p-4">
                <div className="flex justify-between items-center gap-2 min-w-0">
                  <span className="text-lg font-bold text-gray-900">Итого со скидкой:</span>
                  <span className="text-2xl font-bold text-blue-700 break-words">{formatMoney(data.totalAfterDiscount)}</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
