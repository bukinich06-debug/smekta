import type { IEstimateDocumentParser, IEstimateDocumentParserInput, IParsedEstimateDraft } from '@/domain/estimate-import';
import { validateGrokResponse } from './validation';

const XAI_API_URL = 'https://api.x.ai/v1/chat/completions';
const XAI_DEFAULT_MODEL = 'grok-4.20-0309-non-reasoning';

const buildPrompt = (sheetName: string, rows: (string | number | null)[][]): string => {
  const tsv = rows
    .map((row, idx) => `${idx}\t${row.map((cell) => (cell === null ? '' : cell)).join('\t')}`)
    .join('\n');

  return `Ты — помощник для разбора сметы из Excel-файла. 

Файл называется "${sheetName}". Ниже данные в формате TSV (первый столбец — номер строки):

${tsv}

Твоя задача:
1. Найти разделы сметы (обычно это строки с названием раздела и пустыми ценовыми полями или итогами).
2. Найти позиции (строки с наименованием работ, единицей измерения, количеством и ценой за единицу).
3. Вернуть структурированный JSON.

Правила:
- Пропускай заголовки, итоги, пустые строки.
- Если количество или цена пусты/нулевые, всё равно включай позицию (установи null для пустых числовых полей).
- Нормализуй числа: "3 000,50" → 3000.5.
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
                warning: { type: 'string' },
              },
              required: ['name', 'unit'],
            },
          },
        },
        required: ['name', 'items'],
      },
    },
    warnings: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['sections'],
};

export const createGrokParser = (apiKey: string, model?: string): IEstimateDocumentParser => {
  const modelName = model || XAI_DEFAULT_MODEL;

  return {
    async parse(input: IEstimateDocumentParserInput): Promise<IParsedEstimateDraft> {
      const prompt = buildPrompt(input.sheetName, input.rows);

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
          if (errorData.error && errorData.error.message) {
            errorText = `ИИ вернул ошибку: ${errorData.error.message}`;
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
      let parsed: unknown;

      try {
        parsed = JSON.parse(content);
      } catch {
        throw new Error('ИИ вернул некорректный JSON');
      }

      return validateGrokResponse(parsed);
    },
  };
};
