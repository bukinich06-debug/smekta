import { extractText } from 'unpdf';

export interface IPdfReaderResult {
  lines: string[];
}

export const readPdfText = async (fileBuffer: ArrayBuffer): Promise<IPdfReaderResult> => {
  const { text } = await extractText(fileBuffer, { mergePages: true });

  if (!text || text.trim().length === 0) {
    throw new Error('В PDF нет текста (возможно, это скан). Загрузите Excel-файл.');
  }

  const lines = text.split('\n').map((line) => line.trimEnd());

  return { lines };
};
