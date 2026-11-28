import type { IParsedEstimateDraft, IParsedEstimateSection, IParsedEstimateItem } from '@/domain/estimate-import';

interface IGrokParsedItem {
  name?: string;
  unit?: string;
  quantity?: number | string | null;
  unitPrice?: number | string | null;
  comment?: string | null;
  confidence?: 'high' | 'medium' | 'low';
  warning?: string;
}

interface IGrokParsedSection {
  name?: string;
  items?: IGrokParsedItem[];
}

interface IGrokResponse {
  sections?: IGrokParsedSection[];
  warnings?: string[];
}

const normalizeNumber = (value: number | string | null | undefined): number | null => {
  if (value === null || value === undefined || value === '') return null;
  
  if (typeof value === 'number') return value;

  if (typeof value === 'string') {
    const cleaned = value.replace(/\s/g, '').replace(',', '.');
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  }

  return null;
};

const validateItem = (item: IGrokParsedItem): IParsedEstimateItem | null => {
  if (!item.name || typeof item.name !== 'string' || item.name.trim().length === 0) return null;

  const name = item.name.trim().slice(0, 500);
  const unit = item.unit && typeof item.unit === 'string' ? item.unit.trim().slice(0, 50) : 'шт.';
  const quantity = normalizeNumber(item.quantity);
  const unitPrice = normalizeNumber(item.unitPrice);
  const comment = item.comment && typeof item.comment === 'string' ? item.comment.trim().slice(0, 1000) : null;

  const confidence = item.confidence === 'high' || item.confidence === 'medium' || item.confidence === 'low' 
    ? item.confidence 
    : 'high';

  const warning = item.warning && typeof item.warning === 'string' && item.warning.length > 0 ? item.warning : undefined;

  return { name, unit, quantity, unitPrice, comment, confidence, warning };
};

const validateSection = (section: IGrokParsedSection): IParsedEstimateSection | null => {
  if (!section.name || typeof section.name !== 'string' || section.name.trim().length === 0) return null;
  if (!Array.isArray(section.items)) return null;

  const name = section.name.trim().slice(0, 200);
  const items: IParsedEstimateItem[] = [];

  for (const rawItem of section.items) {
    const item = validateItem(rawItem);
    if (item) items.push(item);
  }

  if (items.length === 0) return null;

  return { name, items };
};

export const validateGrokResponse = (response: unknown): IParsedEstimateDraft => {
  if (!response || typeof response !== 'object') {
    throw new Error('ИИ вернул некорректный ответ');
  }

  const data = response as IGrokResponse;

  const sections: IParsedEstimateSection[] = [];

  if (Array.isArray(data.sections)) {
    for (const rawSection of data.sections) {
      const section = validateSection(rawSection);
      if (section) sections.push(section);
    }
  }

  const warnings = Array.isArray(data.warnings) 
    ? data.warnings.filter((w): w is string => typeof w === 'string')
    : [];

  return { sections, warnings };
};
