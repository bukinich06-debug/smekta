export interface ISheetInfo {
  name: string;
  rowCount: number;
}

export interface IParsedEstimateItem {
  name: string;
  unit: string;
  quantity: number | null;
  unitPrice: number | null;
  comment: string | null;
  confidence?: 'high' | 'medium' | 'low';
  warning?: string;
}

export interface IParsedEstimateSection {
  name: string;
  items: IParsedEstimateItem[];
}

export interface IParsedEstimateDraft {
  sections: IParsedEstimateSection[];
  warnings: string[];
}

export interface IEstimateImportPreviewItem {
  name: string;
  unit: string;
  quantity: string;
  unitPrice: string;
  comment: string | null;
  checked: boolean;
  warning?: string;
}

export interface IEstimateImportPreviewSection {
  name: string;
  items: IEstimateImportPreviewItem[];
  total: number;
}

export interface IEstimateImportPreview {
  sections: IEstimateImportPreviewSection[];
  total: number;
  warnings: string[];
}

export interface IEstimateImportCommitItem {
  name: string;
  unit: string;
  quantity: string;
  unitPrice: string;
  comment: string | null;
}

export interface IEstimateImportCommitSection {
  name: string;
  items: IEstimateImportCommitItem[];
}

export interface IEstimateImportCommitInput {
  sections: IEstimateImportCommitSection[];
}
