import * as ExcelJS from 'exceljs';
import type { ISheetInfo } from '@/domain/estimate-import';

export interface IExcelReaderResult {
  sheets: ISheetInfo[];
  defaultSheet: string | null;
}

export interface IExcelSheetData {
  sheetName: string;
  rows: (string | number | null)[][];
}

const trimEmptyRowsAndColumns = (rows: (string | number | null)[][]): (string | number | null)[][] => {
  if (rows.length === 0) return [];

  let minNonEmptyRow = rows.length;
  let maxNonEmptyRow = -1;
  let maxNonEmptyCol = -1;

  rows.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (cell !== null && cell !== '' && cell !== undefined) {
        minNonEmptyRow = Math.min(minNonEmptyRow, rowIndex);
        maxNonEmptyRow = Math.max(maxNonEmptyRow, rowIndex);
        maxNonEmptyCol = Math.max(maxNonEmptyCol, colIndex);
      }
    });
  });

  if (maxNonEmptyRow === -1) return [];

  return rows.slice(minNonEmptyRow, maxNonEmptyRow + 1).map((row) => row.slice(0, maxNonEmptyCol + 1));
};

export const readExcelSheets = async (fileBuffer: Buffer): Promise<IExcelReaderResult> => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(fileBuffer);

  const sheets: ISheetInfo[] = [];
  let defaultSheet: string | null = null;

  workbook.eachSheet((worksheet) => {
    const rowCount = worksheet.actualRowCount;
    if (rowCount > 0) {
      sheets.push({
        name: worksheet.name,
        rowCount,
      });

      if (defaultSheet === null) defaultSheet = worksheet.name;
    }
  });

  return { sheets, defaultSheet };
};

export const readExcelSheet = async (fileBuffer: Buffer, sheetName: string): Promise<IExcelSheetData> => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(fileBuffer);

  const worksheet = workbook.getWorksheet(sheetName);
  if (!worksheet) throw new Error(`Лист "${sheetName}" не найден в файле`);

  const rawRows: (string | number | null)[][] = [];

  worksheet.eachRow({ includeEmpty: true }, (row) => {
    const cells: (string | number | null)[] = [];
    row.eachCell({ includeEmpty: true }, (cell) => {
      let value: string | number | null = null;

      if (cell.value !== null && cell.value !== undefined) {
        if (typeof cell.value === 'string' || typeof cell.value === 'number' || typeof cell.value === 'boolean') {
          value = cell.value.toString();
        } else if (cell.value && typeof cell.value === 'object' && 'result' in cell.value) {
          value = (cell.value as { result: number | string | null }).result;
          if (typeof value === 'number' || typeof value === 'string') {
            value = value.toString();
          } else {
            value = null;
          }
        }

        if (typeof value === 'string') {
          value = value.trim();
          const num = parseFloat(value.replace(/\s/g, '').replace(',', '.'));
          if (!isNaN(num) && value.match(/^[\d\s,.]+$/)) value = num;
        }
      }

      cells.push(value);
    });
    rawRows.push(cells);
  });

  const rows = trimEmptyRowsAndColumns(rawRows);

  return { sheetName, rows };
};
