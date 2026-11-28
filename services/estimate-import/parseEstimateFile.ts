import 'server-only';

import { ownsProject } from '@/services/clients/helpers/assertProjectManager';
import { readExcelSheet } from '@/infrastructure/excel/excelReader';
import { createEstimateParser } from '@/infrastructure/ai/parserFactory';
import type { IEstimateImportPreview } from '@/domain/estimate-import';

interface IParseResult {
  ok: boolean;
  data?: IEstimateImportPreview;
  error?: string;
}

export const parseEstimateFile = async (
  projectId: number,
  userId: number,
  fileBuffer: ArrayBuffer,
  sheetName: string
): Promise<IParseResult> => {
  if (!(await ownsProject(userId, projectId))) {
    return { ok: false, error: 'Проект не найден' };
  }
  try {
    const sheetData = await readExcelSheet(fileBuffer, sheetName);

    if (sheetData.rows.length === 0) {
      return {
        ok: false,
        error: 'Выбранный лист пуст',
      };
    }

    const parser = createEstimateParser();
    const draft = await parser.parse({
      sheetName: sheetData.sheetName,
      rows: sheetData.rows,
    });

    if (draft.sections.length === 0) {
      return {
        ok: false,
        error: 'ИИ не смог найти разделы и позиции в файле. Проверьте формат файла.',
      };
    }

    let totalSum = 0;
    const previewSections = draft.sections.map((section) => {
      let sectionTotal = 0;
      const previewItems = section.items.map((item) => {
        const quantity = item.quantity ?? 0;
        const unitPrice = item.unitPrice ?? 0;
        const itemTotal = quantity * unitPrice;
        sectionTotal += itemTotal;

        const hasPositiveQuantity = item.quantity !== null && item.quantity > 0;

        return {
          name: item.name,
          unit: item.unit,
          quantity: item.quantity?.toString() ?? '0',
          unitPrice: item.unitPrice?.toString() ?? '0',
          comment: item.comment,
          checked: hasPositiveQuantity,
          warning: item.warning,
        };
      });

      totalSum += sectionTotal;

      return {
        name: section.name,
        items: previewItems,
        total: sectionTotal,
      };
    });

    return {
      ok: true,
      data: {
        sections: previewSections,
        total: totalSum,
        warnings: draft.warnings,
      },
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('XAI_API_KEY')) {
        return {
          ok: false,
          error: 'ИИ-импорт не настроен (нет ключа XAI_API_KEY)',
        };
      }

      if (error.message.includes('не найден')) {
        return {
          ok: false,
          error: error.message,
        };
      }

      return {
        ok: false,
        error: `Ошибка при разборе файла: ${error.message}`,
      };
    }

    return {
      ok: false,
      error: 'Неизвестная ошибка при разборе файла',
    };
  }
};
