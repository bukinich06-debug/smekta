import type { IEstimateImportCommitInput } from './types';

export const validateEstimateImportCommit = (input: IEstimateImportCommitInput): string | null => {
  if (!input.sections || input.sections.length === 0) return 'Нет разделов для сохранения';

  for (const section of input.sections) {
    if (!section.name || section.name.trim().length < 1)
      return 'Название раздела обязательно';

    if (section.name.length > 200)
      return 'Название раздела не может превышать 200 символов';

    if (!section.items || section.items.length === 0)
      return `Раздел "${section.name}" не содержит позиций`;

    for (const item of section.items) {
      if (!item.name || item.name.trim().length < 1)
        return 'Наименование позиции обязательно';

      if (item.name.length > 500)
        return 'Наименование позиции не может превышать 500 символов';

      if (!item.unit || item.unit.trim().length < 1)
        return 'Единица измерения обязательна';

      if (item.unit.length > 50)
        return 'Единица измерения не может превышать 50 символов';

      const quantity = parseFloat(item.quantity);
      if (isNaN(quantity) || quantity < 0)
        return `Количество должно быть положительным числом (позиция "${item.name}")`;

      const unitPrice = parseFloat(item.unitPrice);
      if (isNaN(unitPrice) || unitPrice < 0)
        return `Цена за единицу должна быть положительным числом (позиция "${item.name}")`;

      if (item.comment && item.comment.length > 1000)
        return 'Комментарий не может превышать 1000 символов';
    }
  }

  return null;
};
