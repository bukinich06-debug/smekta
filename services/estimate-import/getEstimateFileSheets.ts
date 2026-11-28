'use server';

import { readExcelSheets } from '@/infrastructure/excel/excelReader';
import type { ISheetInfo } from '@/domain/estimate-import';

interface ISheetsResult {
  ok: boolean;
  data?: {
    sheets: ISheetInfo[];
    defaultSheet: string | null;
  };
  error?: string;
}

export const getEstimateFileSheets = async (fileBuffer: Buffer): Promise<ISheetsResult> => {
  try {
    const result = await readExcelSheets(fileBuffer);

    if (result.sheets.length === 0) {
      return {
        ok: false,
        error: 'Файл не содержит листов с данными',
      };
    }

    return {
      ok: true,
      data: result,
    };
  } catch (error) {
    if (error instanceof Error) {
      return {
        ok: false,
        error: `Ошибка при чтении файла: ${error.message}`,
      };
    }

    return {
      ok: false,
      error: 'Ошибка при чтении файла',
    };
  }
};
