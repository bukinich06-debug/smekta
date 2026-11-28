import type { IEstimateDocumentParser } from '@/domain/estimate-import';
import { createGrokParser } from './grok';

export const createEstimateParser = (): IEstimateDocumentParser => {
  const apiKey = process.env.XAI_API_KEY;

  if (!apiKey) throw new Error('XAI_API_KEY не настроен');

  const model = process.env.XAI_MODEL;

  return createGrokParser(apiKey, model);
};
