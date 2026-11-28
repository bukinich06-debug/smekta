import type { IParsedEstimateDraft } from './types';

export type IEstimateDocumentParserInput =
  | {
      kind: 'table';
      sheetName: string;
      rows: (string | number | null)[][];
    }
  | {
      kind: 'text';
      fileName: string;
      lines: string[];
    };

export interface IEstimateDocumentParser {
  parse(input: IEstimateDocumentParserInput): Promise<IParsedEstimateDraft>;
}
