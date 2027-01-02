'use client';

import { useState } from 'react';
import { useEstimate } from '../hooks/useEstimate';
import { useEstimateDiscount } from '../hooks/useEstimateDiscount';
import { useCollapsedSections } from '@/components/shared/hooks/useCollapsedSections';
import { EstimateSection } from './estimateSection';
import { AddSectionForm } from './addSectionForm';
import { useFormatMoney } from '@/components/shared/currency';
import { EstimateImportModal } from '@/components/estimate-import';
import { useBudgetRefetch } from '@/components/client-card/context/budgetRefetchContext';
import { usePdfDownload } from '@/components/shared/hooks/usePdfDownload';
import type { TProjectCurrency } from '@/lib/currency';

interface IEstimateTabProps {
  projectId: number;
  currency: TProjectCurrency;
}

export const EstimateTab = ({ projectId }: IEstimateTabProps) => {
  const formatMoney = useFormatMoney(2);
  const { 
    data, 
    loading, 
    error, 
    success,
    pendingKey,
    reload,
    addSection, 
    editSection, 
    removeSection, 
    addItem, 
    editItem, 
    removeItem,
    toggleVisibility,
    clearMessages,
  } = useEstimate(projectId);
  const { refetch: refetchBudget } = useBudgetRefetch();
  const pdf = usePdfDownload();
  const [showAddSection, setShowAddSection] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const {
    isCollapsed,
    toggleSection,
    expandSection,
    collapseAll,
    expandAll,
    allCollapsed,
    hydrated,
  } = useCollapsedSections(projectId);

  const { saving: discountSaving, error: discountError, success: discountSuccess, saveDiscount } = useEstimateDiscount(projectId);
  const [discountInput, setDiscountInput] = useState<string | null>(null);

  const discountValue =
    discountInput !== null ? discountInput : data?.discountPercent != null ? String(data.discountPercent) : '';

  const handleDiscountSave = async () => {
    const value = discountValue.trim();
    const percent = value === '' || value === '0' ? null : parseFloat(value);

    if (percent !== null && (isNaN(percent) || percent < 0 || percent > 100)) {
      return;
    }

    const current = data?.discountPercent ?? null;
    if (percent === current || (percent === null && (current === null || current === 0))) return;

    await saveDiscount(percent);
    setDiscountInput(null);
    await reload();
    refetchBudget();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">Загрузка...</div>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
          <button onClick={clearMessages} className="ml-2 text-red-900 font-bold">×</button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
          {success}
          <button onClick={clearMessages} className="ml-2 text-green-900 font-bold">×</button>
        </div>
      )}

      {pdf.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {pdf.error}
          <button type="button" onClick={pdf.clearError} className="ml-2 text-red-900 font-bold">×</button>
        </div>
      )}

      <div className="flex flex-col gap-3 mb-6 min-w-0 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-gray-900 min-w-0">Смета проекта</h2>
        <div className="flex flex-wrap gap-2 w-full min-w-0 sm:w-auto sm:justify-end">
          <button
            type="button"
            disabled={pdf.isDownloading('estimate')}
            onClick={() =>
              pdf.downloadPdf(
                'estimate',
                `/api/projects/${projectId}/estimate/pdf`,
                `smeta-project-${projectId}.pdf`
              )
            }
            className="px-3 py-2 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {pdf.isDownloading('estimate') ? 'Скачивание...' : 'Скачать PDF'}
          </button>
          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            Импорт сметы
          </button>
          {data && data.sections.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const sectionIds = data.sections.map(s => s.id);
                if (allCollapsed(sectionIds)) {
                  expandAll();
                } else {
                  collapseAll(sectionIds);
                }
              }}
              className="px-3 py-2 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              {allCollapsed(data.sections.map(s => s.id)) ? 'Развернуть все' : 'Свернуть все'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddSection(true)}
            className="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Добавить раздел
          </button>
        </div>
      </div>

      {showAddSection && (
        <AddSectionForm
          onAdd={async (name) => {
            await addSection(name);
            setShowAddSection(false);
          }}
          onCancel={() => setShowAddSection(false)}
        />
      )}

      {showImportModal && (
        <EstimateImportModal
          projectId={projectId}
          onClose={() => setShowImportModal(false)}
          onSuccess={async () => {
            await reload();
            refetchBudget();
          }}
        />
      )}

      {data && data.sections.length === 0 && (
        <div className="text-center text-gray-500 py-12">
          <p>Смета пока пуста. Добавьте разделы и позиции.</p>
        </div>
      )}

      {data && data.sections.map((section) => (
        <EstimateSection
          key={section.id}
          section={section}
          isCollapsed={isCollapsed(section.id)}
          pendingKey={pendingKey}
          onToggleCollapse={() => toggleSection(section.id)}
          onEditSection={editSection}
          onDeleteSection={removeSection}
          onAddItem={async (sectionId, itemData) => {
            expandSection(sectionId);
            await addItem(sectionId, itemData);
          }}
          onEditItem={editItem}
          onDeleteItem={removeItem}
          onToggleVisibility={toggleVisibility}
        />
      ))}

      {data && data.sections.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700">Скидка, %:</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={discountValue}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  onBlur={handleDiscountSave}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                  }}
                  placeholder="0"
                  disabled={discountSaving}
                  className="w-24 px-2 py-1 border border-gray-300 rounded text-sm disabled:bg-gray-100"
                />
                {discountSuccess && <span className="text-green-600 text-sm">✓ Сохранено</span>}
                {discountError && <span className="text-red-600 text-sm">{discountError}</span>}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Итого:</span>
                <span className="text-xl font-bold text-blue-600">{formatMoney(data.total)}</span>
              </div>
            </div>

            {data.discountPercent && data.discountPercent > 0 && (
              <>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-medium text-gray-900">
                      Скидка {data.discountPercent}%:
                    </span>
                    <span className="text-lg font-bold text-green-600">−{formatMoney(data.discountAmount)}</span>
                  </div>
                </div>

                <div className="bg-blue-100 border border-blue-300 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Итого со скидкой:</span>
                    <span className="text-2xl font-bold text-blue-700">{formatMoney(data.totalAfterDiscount)}</span>
                  </div>
                </div>
              </>
            )}
          </div>
          
          {data.hiddenTotal > 0 && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900">Для заказчика:</span>
                  <span className="text-xl font-bold text-blue-600">
                    {formatMoney(data.discountPercent && data.discountPercent > 0 ? data.visibleTotalAfterDiscount : data.visibleTotal)}
                  </span>
                </div>
              </div>
              
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900">Только для администратора:</span>
                  <span className="text-xl font-bold text-amber-600">{formatMoney(data.hiddenTotal)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
