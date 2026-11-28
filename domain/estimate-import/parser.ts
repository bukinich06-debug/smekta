import type { IParsedEstimateDraft } from './types';

export interface IEstimateDocumentParserInput {
  sheetName: string;
  rows: (string | number | null)[][];
}

export interface IEstimateDocumentParser {
  parse(input: IEstimateDocumentParserInput): Promise<IParsedEstimateDraft>;
}
