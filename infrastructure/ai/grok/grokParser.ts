import type {
  IEstimateDocumentParser,
  IEstimateDocumentParserInput,
  IParsedEstimateDraft,
  IParsedEstimateSection,
} from '@/domain/estimate-import';
import { validateGrokResponse } from './validation';

const XAI_API_URL = 'https://api.x.ai/v1/chat/completions';
const XAI_DEFAULT_MODEL = 'grok-4.20-0309-non-reasoning';

const buildPromptForTable = (sheetName: string, rows: (string | number | null)[][], context?: string): string => {
  const tsv = rows
    .map((row, idx) => `${idx}\t${row.map((cell) => (cell === null ? '' : cell)).join('\t')}`)
    .join('\n');

  const contextInstruction = context
    ? `\n\nВАЖНО: ${context}\nИспользуй название раздела ТОЧНО как оно написано в контексте — не изменяй и не переформулируй его.\n`
    : '';

  return `Ты — помощник для разбора сметы из Excel-файла. 

Файл называется "${sheetName}". Ниже данные в формате TSV (первый столбец — номер строки):

${tsv}${contextInstruction}

Твоя задача:
1. Найти разделы сметы (обычно это строки с названием раздела и пустыми ценовыми полями или итогами).
2. Найти позиции (строки с наименованием работ, единицей измерения, количеством и ценой за единицу).
3. Вернуть структурированный JSON.

Правила:
- Пропускай заголовки, итоги, пустые строки.
- Если количество или цена пусты/нулевые, всё равно включай позицию (установи null для пустых числовых полей).
- Нормализуй числа: "3 000,50" → 3000.5, но строки типа "1." или "1.1" оставляй как есть (это номера).
- ВСЕГДА используй названия разделов ТОЧНО как они написаны в файле — не изменяй формулировки.
- Если не уверен в разборе строки, установи "confidence": "low" и добавь "warning".
- Если файл не похож на смету или ничего не найдено, верни пустой массив разделов и добавь предупреждение в "warnings".

Формат ответа (JSON):
{
  "sections": [
    {
      "name": "Название раздела",
      "items": [
        {
          "name": "Наименование работы",
          "unit": "ед. изм.",
          "quantity": 123.45 или null,
          "unitPrice": 678.90 или null,
          "comment": "комментарий или null",
          "confidence": "high" | "medium" | "low",
          "warning": "текст предупреждения (опционально)"
        }
      ]
    }
  ],
  "warnings": ["общие предупреждения (если есть)"]
}

Верни только JSON без дополнительного текста.`;
};

const buildPromptForText = (fileName: string, lines: string[], context?: string): string => {
  const numberedLines = lines.map((line, idx) => `${idx}: ${line}`).join('\n');

  const contextInstruction = context
    ? `\n\nВАЖНО: ${context}\nИспользуй название раздела ТОЧНО как оно написано в контексте — не изменяй и не переформулируй его.\n`
    : '';

  return `Ты — помощник для разбора сметы из PDF-файла.

Файл называется "${fileName}". Ниже текст из PDF (строки пронумерованы):

${numberedLines}${contextInstruction}

Твоя задача:
1. Найти разделы сметы (строки вида "1. Название раздела" без подномеров типа "1.1").
2. Найти позиции работ. Длинные названия могут переноситься на 2 строки — объедини их.
3. Извлечь: наименование, единицу измерения, количество, цену за единицу (нормализуй: "1 000,00 ₽" → 1000).

Правила:
- Пропускай заголовки, итоги, пустые строки.
- Если количество или цена не найдены, установи null.
- ВСЕГДА используй названия разделов ТОЧНО как написаны — не изменяй формулировки.
- Если не уверен в разборе, установи "confidence": "low" и добавь "warning".
- Если файл не похож на смету или ничего не найдено, верни пустой массив разделов и добавь предупреждение в "warnings".

Формат ответа (JSON):
{
  "sections": [
    {
      "name": "Название раздела",
      "items": [
        {
          "name": "Наименование работы",
          "unit": "ед. изм.",
          "quantity": 123.45 или null,
          "unitPrice": 678.90 или null,
          "comment": "комментарий или null",
          "confidence": "high" | "medium" | "low",
          "warning": "текст предупреждения (опционально)"
        }
      ]
    }
  ],
  "warnings": ["общие предупреждения (если есть)"]
}

Верни только JSON без дополнительного текста.`;
};

const schema = {
  type: 'object',
  properties: {
    sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                unit: { type: 'string' },
                quantity: { type: ['number', 'null'] },
                unitPrice: { type: ['number', 'null'] },
                comment: { type: ['string', 'null'] },
                confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
                warning: { type: ['string', 'null'] },
              },
              required: ['name', 'unit', 'quantity', 'unitPrice', 'comment', 'confidence', 'warning'],
              additionalProperties: false,
            },
          },
        },
        required: ['name', 'items'],
        additionalProperties: false,
      },
    },
    warnings: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['sections', 'warnings'],
  additionalProperties: false,
};

const CHUNK_SIZE = 120;

const extractSectionName = (row: (string | number | null)[]): string | null => {
  const firstCell = row[0];
  if (typeof firstCell === 'string' && firstCell.match(/^\d+\./)) {
    const textCells = row.filter((cell) => typeof cell === 'string' && cell.length > 0);
    return textCells.join(' ').trim();
  }
  return null;
};

const extractSectionNameFromLine = (line: string): string | null => {
  if (line.match(/^\s*\d+\.\s+\S/) && !line.match(/^\s*\d+\.\d+/)) {
    return line.trim();
  }
  return null;
};

const CHUNK_SIZE_ROWS = 120;
const CHUNK_SIZE_LINES = 150;

const chunkRows = (
  rows: (string | number | null)[][],
  chunkSize: number
): Array<{ rows: (string | number | null)[][]; headerRows: (string | number | null)[][]; lastSection: string | null }> => {
  if (rows.length <= chunkSize) {
    return [{ rows, headerRows: [], lastSection: null }];
  }

  const chunks: Array<{ rows: (string | number | null)[][]; headerRows: (string | number | null)[][]; lastSection: string | null }> = [];
  const headerRows = rows.slice(0, Math.min(3, rows.length));
  let lastSection: string | null = null;

  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunkRows = rows.slice(i, i + chunkSize);
    chunks.push({
      rows: chunkRows,
      headerRows: i > 0 ? headerRows : [],
      lastSection,
    });

    for (let j = chunkRows.length - 1; j >= 0; j--) {
      const sectionName = extractSectionName(chunkRows[j]);
      if (sectionName) {
        lastSection = sectionName;
        break;
      }
    }
  }

  return chunks;
};

const chunkLines = (
  lines: string[],
  chunkSize: number
): Array<{ lines: string[]; lastSection: string | null }> => {
  if (lines.length <= chunkSize) {
    return [{ lines, lastSection: null }];
  }

  const chunks: Array<{ lines: string[]; lastSection: string | null }> = [];
  let lastSection: string | null = null;

  for (let i = 0; i < lines.length; i += chunkSize) {
    const chunkLines = lines.slice(i, i + chunkSize);
    chunks.push({
      lines: chunkLines,
      lastSection,
    });

    for (let j = chunkLines.length - 1; j >= 0; j--) {
      const sectionName = extractSectionNameFromLine(chunkLines[j]);
      if (sectionName) {
        lastSection = sectionName;
        break;
      }
    }
  }

  return chunks;
};

const callGrokAPI = async (
  apiKey: string,
  modelName: string,
  input: IEstimateDocumentParserInput,
  context?: string
): Promise<unknown> => {
  const prompt =
    input.kind === 'table'
      ? buildPromptForTable(input.sheetName, input.rows, context)
      : buildPromptForText(input.fileName, input.lines, context);

  const requestBody = {
    model: modelName,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'estimate_parse',
        strict: true,
        schema,
      },
    },
  };

  const response = await fetch(XAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const status = response.status;
    let errorText = `ИИ вернул ошибку (HTTP ${status})`;

    try {
      const errorData = await response.json();
      if (typeof errorData.error === 'string') {
        errorText = `ИИ вернул ошибку (HTTP ${status}): ${errorData.error}`;
      } else if (errorData.error && errorData.error.message) {
        errorText = `ИИ вернул ошибку (HTTP ${status}): ${errorData.error.message}`;
      }
    } catch {
      // empty
    }

    throw new Error(errorText);
  }

  const data = await response.json();

  if (!data.choices || !data.choices[0] || !data.choices[0].message || !data.choices[0].message.content) {
    throw new Error('ИИ вернул пустой ответ');
  }

  const content = data.choices[0].message.content;

  try {
    return JSON.parse(content);
  } catch {
    throw new Error('ИИ вернул некорректный JSON');
  }
};

const mergeDrafts = (drafts: IParsedEstimateDraft[]): IParsedEstimateDraft => {
  const mergedSections: IParsedEstimateSection[] = [];
  const allWarnings: string[] = [];

  for (const draft of drafts) {
    allWarnings.push(...draft.warnings);

    for (const section of draft.sections) {
      const existing = mergedSections.find((s) => s.name === section.name);
      if (existing) {
        existing.items.push(...section.items);
      } else {
        mergedSections.push({ ...section });
      }
    }
  }

  return {
    sections: mergedSections,
    warnings: allWarnings,
  };
};

export const createGrokParser = (apiKey: string, model?: string): IEstimateDocumentParser => {
  const modelName = model || XAI_DEFAULT_MODEL;

  return {
    async parse(input: IEstimateDocumentParserInput): Promise<IParsedEstimateDraft> {
      if (input.kind === 'table') {
        const chunks = chunkRows(input.rows, CHUNK_SIZE_ROWS);

        if (chunks.length === 1) {
          const parsed = await callGrokAPI(apiKey, modelName, input);
          return validateGrokResponse(parsed);
        }

        const promises = chunks.map(async (chunk) => {
          const context = chunk.lastSection
            ? `Строки до первого заголовка раздела в этом фрагменте относятся к разделу: "${chunk.lastSection}". Используй это название ТОЧНО как написано.`
            : '';
          const chunkInput: IEstimateDocumentParserInput = {
            kind: 'table',
            sheetName: input.sheetName,
            rows: [...chunk.headerRows, ...chunk.rows],
          };
          const parsed = await callGrokAPI(apiKey, modelName, chunkInput, context);
          return validateGrokResponse(parsed);
        });

        const results = await Promise.all(promises);
        return mergeDrafts(results);
      } else {
        const chunks = chunkLines(input.lines, CHUNK_SIZE_LINES);

        if (chunks.length === 1) {
          const parsed = await callGrokAPI(apiKey, modelName, input);
          return validateGrokResponse(parsed);
        }

        const promises = chunks.map(async (chunk) => {
          const context = chunk.lastSection
            ? `Строки до первого заголовка раздела в этом фрагменте относятся к разделу: "${chunk.lastSection}". Используй это название ТОЧНО как написано.`
            : '';
          const chunkInput: IEstimateDocumentParserInput = {
            kind: 'text',
            fileName: input.fileName,
            lines: chunk.lines,
          };
          const parsed = await callGrokAPI(apiKey, modelName, chunkInput, context);
          return validateGrokResponse(parsed);
        });

        const results = await Promise.all(promises);
        return mergeDrafts(results);
      }
    },
  };
};
