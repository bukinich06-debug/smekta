'use client';

import { useState } from 'react';
import type { IEstimateSectionWithItems } from '@/domain/estimates';
import { EstimateItem } from './estimateItem';
import { AddItemForm } from './addItemForm';
import { formatMoney } from '../helpers/formatMoney';

interface IEstimateSectionProps {
  section: IEstimateSectionWithItems;
  isCollapsed: boolean;
  pendingKey?: string | null;
  onToggleCollapse: () => void;
  onEditSection: (id: number, name: string) => Promise<void>;
  onDeleteSection: (id: number) => Promise<void>;
  onAddItem: (sectionId: number, itemData: {
    name: string;
    unit: string;
    quantity: string;
    unitPrice: string;
    comment?: string;
  }) => Promise<void>;
  onEditItem: (id: number, itemData: {
    name?: string;
    unit?: string;
    quantity?: string;
    unitPrice?: string;
    comment?: string;
    status?: 'DRAFT' | 'AGREED';
    isVisibleToClient?: boolean;
  }) => Promise<void>;
  onDeleteItem: (id: number) => Promise<void>;
  onToggleVisibility: (id: number) => Promise<void>;
  onToggleStatus: (id: number) => Promise<void>;
}

export const EstimateSection = ({
  section,
  isCollapsed,
  pendingKey,
  onToggleCollapse,
  onEditSection,
  onDeleteSection,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onToggleVisibility,
  onToggleStatus,
}: IEstimateSectionProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(section.name);
  const [showAddItem, setShowAddItem] = useState(false);

  const sectionPending =
    pendingKey === `section:${section.id}` || pendingKey === `item-new:${section.id}`;

  const handleSaveEdit = async () => {
    if (!editName.trim()) return;
    await onEditSection(section.id, editName.trim());
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (confirm(`Удалить раздел "${section.name}"? Все позиции в разделе также будут удалены.`))
      await onDeleteSection(section.id);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg mb-6">
      <div className="bg-gray-100 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
        {isEditing ? (
          <div className="flex items-center gap-2 flex-1">
            <button
              onClick={onToggleCollapse}
              className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
              aria-label={isCollapsed ? 'Развернуть раздел' : 'Свернуть раздел'}
              aria-expanded={!isCollapsed}
            >
              <span className={`inline-block transition-transform ${isCollapsed ? '' : 'rotate-90'}`}>▸</span>
            </button>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="flex-1 px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <button
              onClick={handleSaveEdit}
              disabled={sectionPending}
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm disabled:opacity-50"
            >
              Сохранить
            </button>
            <button
              onClick={() => {
                setEditName(section.name);
                setIsEditing(false);
              }}
              disabled={sectionPending}
              className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 text-sm disabled:opacity-50"
            >
              Отмена
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <button
                onClick={onToggleCollapse}
                className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                aria-label={isCollapsed ? 'Развернуть раздел' : 'Свернуть раздел'}
                aria-expanded={!isCollapsed}
              >
                <span className={`inline-block transition-transform ${isCollapsed ? '' : 'rotate-90'}`}>▸</span>
              </button>
              <h3 
                className="text-lg font-semibold text-gray-900 cursor-pointer select-none"
                onClick={onToggleCollapse}
              >
                {section.name}
              </h3>
              <div className="flex gap-3 text-sm">
                <span className="text-gray-900 font-medium">Итого: {formatMoney(section.total)}</span>
                {section.hiddenTotal > 0 && (
                  <>
                    <span className="text-blue-600">Для клиента: {formatMoney(section.visibleTotal)}</span>
                    <span className="text-amber-600">Скрыто: {formatMoney(section.hiddenTotal)}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (isCollapsed) onToggleCollapse();
                  setShowAddItem(true);
                }}
                disabled={sectionPending}
                className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm disabled:opacity-50"
              >
                Добавить позицию
              </button>
              <button
                onClick={() => setIsEditing(true)}
                disabled={sectionPending}
                className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 text-sm disabled:opacity-50"
              >
                Переименовать
              </button>
              <button
                onClick={handleDelete}
                disabled={sectionPending}
                className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm disabled:opacity-50"
              >
                Удалить раздел
              </button>
            </div>
          </>
        )}
      </div>

      {!isCollapsed && (
        <>
          {showAddItem && (
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <AddItemForm
                sectionId={section.id}
                onAdd={async (itemData) => {
                  await onAddItem(section.id, itemData);
                  setShowAddItem(false);
                }}
                onCancel={() => setShowAddItem(false)}
              />
            </div>
          )}

          {section.items.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              Раздел пока пуст. Добавьте позиции.
            </div>
          ) : (
            <div className="overflow-x-auto w-full min-w-0 max-w-full">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700 w-12">№</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Наименование</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700 w-24">Ед. изм.</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-700 w-24">Кол-во</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-700 w-32">Цена</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-700 w-32">Сумма</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Комментарий</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700 w-32">Статус</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-700 w-32">Видимость</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-700 w-20">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {section.items.map((item, index) => (
                    <EstimateItem
                      key={item.id}
                      item={item}
                      index={index + 1}
                      pending={pendingKey === `item:${item.id}`}
                      onEdit={onEditItem}
                      onDelete={onDeleteItem}
                      onToggleVisibility={onToggleVisibility}
                      onToggleStatus={onToggleStatus}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};
