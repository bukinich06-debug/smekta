'use client';

import type { TProjectCurrency } from '@/lib/currency';
import { useSaldoTab } from '../hooks/useSaldoTab';
import { MovementsList } from './movementsList';
import { SaldoLinesTable } from './saldoLinesTable';
import { SaldoSummaryCards } from './saldoSummary';

interface ISaldoTabProps {
  projectId: number;
  currency: TProjectCurrency;
}

export const SaldoTab = ({ projectId }: ISaldoTabProps) => {
  const {
    data,
    loading,
    actionLoading,
    error,
    success,
    expandedKeys,
    editingExpense,
    addingKey,
    clearMessages,
    toggleExpanded,
    setAddingKey,
    setEditingExpense,
    createExpense,
    updateExpense,
    removeExpense,
  } = useSaldoTab(projectId);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">Загрузка...</div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-w-0">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
          <button type="button" onClick={clearMessages} className="ml-2 text-red-900 font-bold">
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
          {success}
          <button type="button" onClick={clearMessages} className="ml-2 text-green-900 font-bold">
            ×
          </button>
        </div>
      )}

      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Сальдо</h2>
        <p className="text-sm text-gray-500 mt-1">
          Внутренняя себестоимость и прибыль по позициям сметы и допработам
          {data.discountPercent ? ` (скидка сметы ${data.discountPercent}%)` : ''}
        </p>
      </div>

      <SaldoSummaryCards summary={data.summary} />

      <SaldoLinesTable
        title="Смета"
        sections={data.estimateSections}
        totals={data.estimateTotals}
        lineKeyPrefix="estimate"
        expandedKeys={expandedKeys}
        actionLoading={actionLoading}
        addingKey={addingKey}
        editingExpense={editingExpense}
        onToggle={toggleExpanded}
        onStartAdd={setAddingKey}
        onCancelAdd={() => setAddingKey(null)}
        onStartEdit={(key, expense) => setEditingExpense({ key, expense })}
        onCancelEdit={() => setEditingExpense(null)}
        onCreate={createExpense}
        onUpdate={updateExpense}
        onDelete={removeExpense}
      />

      <SaldoLinesTable
        title="Допработы"
        lines={data.extraWorks}
        totals={data.extraTotals}
        lineKeyPrefix="extra"
        expandedKeys={expandedKeys}
        actionLoading={actionLoading}
        addingKey={addingKey}
        editingExpense={editingExpense}
        onToggle={toggleExpanded}
        onStartAdd={setAddingKey}
        onCancelAdd={() => setAddingKey(null)}
        onStartEdit={(key, expense) => setEditingExpense({ key, expense })}
        onCancelEdit={() => setEditingExpense(null)}
        onCreate={createExpense}
        onUpdate={updateExpense}
        onDelete={removeExpense}
      />

      <MovementsList movements={data.movements} />
    </div>
  );
};
