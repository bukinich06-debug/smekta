import { getDocumentProxy } from 'unpdf';

export interface IPdfReaderResult {
  lines: string[];
}

interface ITextItem {
  str: string;
  x: number;
  y: number;
}

const Y_TOLERANCE = 2.5;
const LARGE_GAP_THRESHOLD = 15;

export const readPdfText = async (fileBuffer: ArrayBuffer): Promise<IPdfReaderResult> => {
  const pdf = await getDocumentProxy(fileBuffer);
  const allLines: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    const items: ITextItem[] = textContent.items
      .filter((item: any) => item.str && item.str.trim().length > 0)
      .map((item: any) => ({
        str: item.str,
        x: item.transform[4],
        y: item.transform[5],
      }));

    if (items.length === 0) continue;

    const groupedByY = new Map<number, ITextItem[]>();

    for (const item of items) {
      let matchedY: number | null = null;

      for (const existingY of groupedByY.keys()) {
        if (Math.abs(existingY - item.y) <= Y_TOLERANCE) {
          matchedY = existingY;
          break;
        }
      }

      if (matchedY !== null) {
        groupedByY.get(matchedY)!.push(item);
      } else {
        groupedByY.set(item.y, [item]);
      }
    }

    const sortedYs = Array.from(groupedByY.keys()).sort((a, b) => b - a);

    for (const y of sortedYs) {
      const lineItems = groupedByY.get(y)!;
      lineItems.sort((a, b) => a.x - b.x);

      const lineParts: string[] = [];
      for (let i = 0; i < lineItems.length; i++) {
        if (i > 0) {
          const gap = lineItems[i].x - (lineItems[i - 1].x + lineItems[i - 1].str.length * 5);
          if (gap > LARGE_GAP_THRESHOLD) {
            lineParts.push(' | ');
          } else {
            lineParts.push(' ');
          }
        }
        lineParts.push(lineItems[i].str);
      }

      const line = lineParts.join('').trimEnd();
      if (line.length > 0) {
        allLines.push(line);
      }
    }
  }

  if (allLines.length === 0) {
    throw new Error('В PDF нет текста (возможно, это скан). Загрузите Excel-файл.');
  }

  return { lines: allLines };
};
