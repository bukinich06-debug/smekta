'use client';

import { Fragment } from 'react';
import type { ISaldoBlockTotals, ISaldoEstimateSection, ISaldoLine, ISaldoLineExpense } from '@/domain/saldo';
import { formatDate } from '../helpers/formatDate';
import { diffClassName, formatDiffText } from '../helpers/formatDiff';
import { useCurrency, useFormatMoney } from '@/components/shared/currency';
import { ExpenseForm } from './expenseForm';

interface IExpenseFormData {
  date: Date;
  amount: number;
  comment: string;
}

interface ISaldoLinesTableProps {
  title: string;
  sections?: ISaldoEstimateSection[];
  lines?: ISaldoLine[];
  totals: ISaldoBlockTotals;
  lineKeyPrefix: 'estimate' | 'extra';
  expandedKeys: Set<string>;
  actionLoading: boolean;
  addingKey: string | null;
  editingExpense: { key: string; expense: ISaldoLineExpense } | null;
  onToggle: (key: string) => void;
  onStartAdd: (key: string) => void;
  onCancelAdd: () => void;
  onStartEdit: (key: string, expense: ISaldoLineExpense) => void;
  onCancelEdit: () => void;
  onCreate: (
    link: { estimateItemId?: number; extraWorkId?: number },
    form: IExpenseFormData
  ) => Promise<void>;
  onUpdate: (expenseId: number, form: IExpenseFormData) => Promise<void>;
  onDelete: (expenseId: number) => Promise<void>;
}

const lineKey = (prefix: string, id: number) => `${prefix}:${id}`;

export const SaldoLinesTable = ({
  title,
  sections,
  lines,
  totals,
  lineKeyPrefix,
  expandedKeys,
  actionLoading,
  addingKey,
  editingExpense,
  onToggle,
  onStartAdd,
  onCancelAdd,
  onStartEdit,
  onCancelEdit,
  onCreate,
  onUpdate,
  onDelete,
}: ISaldoLinesTableProps) => {
  const currency = useCurrency();
  const formatMoney = useFormatMoney(2);
  const renderLine = (line: ISaldoLine) => {
    const key = lineKey(lineKeyPrefix, line.id);
    const open = expandedKeys.has(key);
    const link =
      lineKeyPrefix === 'estimate' ? { estimateItemId: line.id } : { extraWorkId: line.id };

    return (
      <Fragment key={key}>
        <tr className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer" onClick={() => onToggle(key)}>
          <td className="px-3 py-2 text-center whitespace-nowrap">
            {line.done ? (
              <span className="text-green-600 font-semibold" title="Выполнено">
                ✓
              </span>
            ) : (
              <span className="text-gray-300">—</span>
            )}
          </td>
          <td className="px-3 py-2 text-sm text-gray-900">
            <span className="mr-1 text-gray-400">{open ? '▾' : '▸'}</span>
            {line.name}
          </td>
          <td className="px-3 py-2 text-sm text-right whitespace-nowrap">{formatMoney(line.price)}</td>
          <td className="px-3 py-2 text-sm text-right whitespace-nowrap">{formatMoney(line.spent)}</td>
          <td className={`px-3 py-2 text-sm text-right whitespace-nowrap ${diffClassName(line.diff)}`}>
            {formatDiffText(line.diff, currency)}
          </td>
        </tr>
        {open && (
          <tr className="bg-slate-50">
            <td colSpan={5} className="px-3 py-3">
              <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                {line.expenses.length === 0 && addingKey !== key && (
                  <p className="text-sm text-gray-500">Трат пока нет</p>
                )}

                {line.expenses.map((expense) => {
                  const isEditing =
                    editingExpense?.key === key && editingExpense.expense.id === expense.id;
                  if (isEditing && editingExpense) {
                    return (
                      <ExpenseForm
                        key={expense.id}
                        loading={actionLoading}
                        initial={editingExpense.expense}
                        submitLabel="Сохранить"
                        onSubmit={(form) => onUpdate(expense.id, form)}
                        onCancel={onCancelEdit}
                      />
                    );
                  }

                  return (
                    <div
                      key={expense.id}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm border border-gray-200 rounded-md px-3 py-2 bg-white"
                    >
                      <span className="text-gray-600 whitespace-nowrap">{formatDate(expense.date)}</span>
                      <span className="font-medium text-red-600 whitespace-nowrap">
                        −{formatMoney(expense.amount)}
                      </span>
                      <span className="text-gray-500 flex-1 min-w-[8rem]">
                        {expense.comment || '—'}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="text-blue-600 hover:underline disabled:opacity-50"
                          onClick={() => onStartEdit(key, expense)}
                          disabled={actionLoading}
                        >
                          Изменить
                        </button>
                        <button
                          type="button"
                          className="text-red-600 hover:underline disabled:opacity-50"
                          onClick={() => onDelete(expense.id)}
                          disabled={actionLoading}
                        >
                          {actionLoading ? 'Удаление...' : 'Удалить'}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {addingKey === key ? (
                  <ExpenseForm
                    loading={actionLoading}
                    submitLabel="Добавить"
                    onSubmit={(form) => onCreate(link, form)}
                    onCancel={onCancelAdd}
                  />
                ) : (
                  <button
                    type="button"
                    className="text-sm text-blue-600 hover:underline disabled:opacity-50"
                    onClick={() => onStartAdd(key)}
                    disabled={actionLoading}
                  >
                    + Добавить трату
                  </button>
                )}
              </div>
            </td>
          </tr>
        )}
      </Fragment>
    );
  };

  const hasRows =
    (sections && sections.some((s) => s.lines.length > 0)) || (lines && lines.length > 0);

  return (
    <div className="mb-8 min-w-0">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">{title}</h3>
      <div className="min-w-0 overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-[640px] w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase w-12">Готово</th>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase">Работа</th>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase text-right">Цена</th>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase text-right">
                Потрачено
              </th>
              <th className="px-3 py-2 text-xs font-medium text-gray-500 uppercase text-right">
                Разница
              </th>
            </tr>
          </thead>
          <tbody>
            {!hasRows && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-sm text-gray-500">
                  Нет позиций
                </td>
              </tr>
            )}

            {sections?.map((section) => (
              <Fragment key={`section-${section.id}`}>
                <tr className="bg-gray-100">
                  <td colSpan={5} className="px-3 py-2 text-sm font-medium text-gray-700">
                    {section.name}
                  </td>
                </tr>
                {section.lines.map((line) => renderLine(line))}
              </Fragment>
            ))}

            {lines?.map((line) => renderLine(line))}
          </tbody>
          <tfoot className="bg-gray-50 border-t border-gray-200">
            <tr>
              <td colSpan={2} className="px-3 py-2 text-sm font-semibold text-gray-900">
                Итого по выполненным
              </td>
              <td className="px-3 py-2 text-sm font-semibold text-right whitespace-nowrap">
                {formatMoney(totals.price)}
              </td>
              <td className="px-3 py-2 text-sm font-semibold text-right whitespace-nowrap">
                {formatMoney(totals.spent)}
              </td>
              <td
                className={`px-3 py-2 text-sm text-right whitespace-nowrap ${diffClassName(totals.diff)}`}
              >
                {formatDiffText(totals.diff, currency)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
