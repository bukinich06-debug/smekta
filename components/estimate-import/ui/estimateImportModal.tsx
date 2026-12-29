'use client';

import { useState, useRef } from 'react';
import { useEstimateImport } from '../hooks/useEstimateImport';
import type { IEstimateImportPreviewSection, IEstimateImportPreviewItem } from '@/domain/estimate-import';

interface IEstimateImportModalProps {
  projectId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export const EstimateImportModal = ({ projectId, onClose, onSuccess }: IEstimateImportModalProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [editedSectionsState, setEditedSectionsState] = useState<IEstimateImportPreviewSection[]>([]);
  const [previewKey, setPreviewKey] = useState<string | null>(null);

  const { loading, error, sheets, defaultSheet, preview, loadSheets, parseFile, commitImport, clearError } =
    useEstimateImport(projectId);

  const currentPreviewKey = preview ? JSON.stringify(preview.sections.map(s => s.name)) : null;

  if (currentPreviewKey && currentPreviewKey !== previewKey) {
    setPreviewKey(currentPreviewKey);
    setEditedSectionsState(preview!.sections);
  }

  if (defaultSheet && selectedSheet === '') {
    setSelectedSheet(defaultSheet);
  }

  const workingSections = preview ? editedSectionsState : [];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setSelectedSheet('');

    const isPdf = selectedFile.name.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      await parseFile(selectedFile, '');
    } else {
      await loadSheets(selectedFile);
    }
  };

  const handleParse = async () => {
    if (!file || !selectedSheet) return;
    await parseFile(file, selectedSheet);
  };

  const handleSave = async () => {
    const success = await commitImport(workingSections);
    if (success) {
      onSuccess();
      onClose();
    }
  };

  const toggleItemCheck = (sectionIndex: number, itemIndex: number) => {
    setEditedSectionsState((prev) =>
      prev.map((section, sIdx) => {
        if (sIdx !== sectionIndex) return section;
        return {
          ...section,
          items: section.items.map((item, iIdx) => {
            if (iIdx !== itemIndex) return item;
            return { ...item, checked: !item.checked };
          }),
        };
      })
    );
  };

  const toggleSectionCheck = (sectionIndex: number) => {
    setEditedSectionsState((prev) =>
      prev.map((section, sIdx) => {
        if (sIdx !== sectionIndex) return section;
        const anyChecked = section.items.some((item) => item.checked);
        return {
          ...section,
          items: section.items.map((item) => ({ ...item, checked: !anyChecked })),
        };
      })
    );
  };

  const updateItem = (
    sectionIndex: number,
    itemIndex: number,
    field: keyof IEstimateImportPreviewItem,
    value: string
  ) => {
    setEditedSectionsState((prev) =>
      prev.map((section, sIdx) => {
        if (sIdx !== sectionIndex) return section;
        return {
          ...section,
          items: section.items.map((item, iIdx) => {
            if (iIdx !== itemIndex) return item;
            return { ...item, [field]: value };
          }),
        };
      })
    );
  };

  const deleteItem = (sectionIndex: number, itemIndex: number) => {
    setEditedSectionsState((prev) =>
      prev.map((section, sIdx) => {
        if (sIdx !== sectionIndex) return section;
        return {
          ...section,
          items: section.items.filter((_, iIdx) => iIdx !== itemIndex),
        };
      })
    );
  };

  const updateSectionName = (sectionIndex: number, name: string) => {
    setEditedSectionsState((prev) =>
      prev.map((section, sIdx) => {
        if (sIdx !== sectionIndex) return section;
        return { ...section, name };
      })
    );
  };

  const deleteSection = (sectionIndex: number) => {
    setEditedSectionsState((prev) => prev.filter((_, sIdx) => sIdx !== sectionIndex));
  };

  const calculateTotal = () => {
    return workingSections.reduce((total, section) => {
      return (
        total +
        section.items.reduce((sectionTotal, item) => {
          if (!item.checked) return sectionTotal;
          const qty = parseFloat(item.quantity) || 0;
          const price = parseFloat(item.unitPrice) || 0;
          return sectionTotal + qty * price;
        }, 0)
      );
    }, 0);
  };

  const formatMoney = (value: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Импорт сметы</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            disabled={loading}
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
              <button onClick={clearError} className="ml-2 text-red-900 font-bold">
                ×
              </button>
            </div>
          )}

          {!preview && (
            <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Файл Excel (.xlsx) или PDF</label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.pdf"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {loading && !sheets && !preview && (
                  <p className="mt-2 text-sm text-blue-700">Чтение файла...</p>
                )}
              </div>

              {sheets && sheets.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Выберите лист для импорта</label>
                  <select
                    value={selectedSheet}
                    onChange={(e) => setSelectedSheet(e.target.value)}
                    disabled={loading}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">-- Выберите лист --</option>
                    {sheets.map((sheet) => (
                      <option key={sheet.name} value={sheet.name}>
                        {sheet.name} ({sheet.rowCount} строк)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {sheets && sheets.length > 0 && selectedSheet && (
                <button
                  onClick={handleParse}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {loading ? 'ИИ разбирает файл… это может занять до минуты' : 'Разобрать файл'}
                </button>
              )}
            </div>
          )}

          {preview && workingSections.length > 0 && (
            <div className="space-y-4">
              {preview.warnings.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded">
                  <div className="font-semibold mb-1">Предупреждения:</div>
                  <ul className="list-disc list-inside text-sm">
                    {preview.warnings.map((warning, idx) => (
                      <li key={idx}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              {workingSections.map((section, sectionIndex) => (
                <div key={sectionIndex} className="border border-gray-300 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="checkbox"
                        checked={section.items.some((item) => item.checked)}
                        onChange={() => toggleSectionCheck(sectionIndex)}
                        className="h-5 w-5"
                      />
                      <input
                        type="text"
                        value={section.name}
                        onChange={(e) => updateSectionName(sectionIndex, e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded font-semibold"
                      />
                    </div>
                    <button
                      onClick={() => deleteSection(sectionIndex)}
                      className="ml-2 text-red-600 hover:text-red-800 font-bold"
                    >
                      Удалить раздел
                    </button>
                  </div>

                  <div className="space-y-2">
                    {section.items.map((item, itemIndex) => (
                      <div
                        key={itemIndex}
                        className={`border rounded p-3 ${item.warning ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200'}`}
                      >
                        <div className="flex items-start gap-2">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => toggleItemCheck(sectionIndex, itemIndex)}
                            className="mt-1 h-5 w-5"
                          />
                          <div className="flex-1 grid grid-cols-5 gap-2">
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => updateItem(sectionIndex, itemIndex, 'name', e.target.value)}
                              className="col-span-2 px-2 py-1 text-sm border border-gray-300 rounded"
                              placeholder="Наименование"
                            />
                            <input
                              type="text"
                              value={item.unit}
                              onChange={(e) => updateItem(sectionIndex, itemIndex, 'unit', e.target.value)}
                              className="px-2 py-1 text-sm border border-gray-300 rounded"
                              placeholder="Ед. изм."
                            />
                            <input
                              type="text"
                              value={item.quantity}
                              onChange={(e) => updateItem(sectionIndex, itemIndex, 'quantity', e.target.value)}
                              className="px-2 py-1 text-sm border border-gray-300 rounded"
                              placeholder="Кол-во"
                            />
                            <input
                              type="text"
                              value={item.unitPrice}
                              onChange={(e) => updateItem(sectionIndex, itemIndex, 'unitPrice', e.target.value)}
                              className="px-2 py-1 text-sm border border-gray-300 rounded"
                              placeholder="Цена"
                            />
                          </div>
                          <button
                            onClick={() => deleteItem(sectionIndex, itemIndex)}
                            className="text-red-600 hover:text-red-800 font-bold"
                          >
                            ×
                          </button>
                        </div>
                        {item.comment && (
                          <div className="mt-2 ml-7">
                            <input
                              type="text"
                              value={item.comment}
                              onChange={(e) => updateItem(sectionIndex, itemIndex, 'comment', e.target.value)}
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                              placeholder="Комментарий"
                            />
                          </div>
                        )}
                        {item.warning && (
                          <div className="mt-2 ml-7 text-xs text-yellow-700">⚠ {item.warning}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Итого (только выбранные):</span>
                  <span className="text-2xl font-bold text-blue-600">{formatMoney(calculateTotal())}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            Отмена
          </button>
          {preview && (
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
