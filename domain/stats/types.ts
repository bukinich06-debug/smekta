import type { ProjectCurrency, ProjectStatus } from '@prisma/client';

export interface IAdminStatsFilters {
  projectId?: number;
  status?: ProjectStatus;
  currency?: ProjectCurrency;
}

export interface IAdminStatsProjectOption {
  id: number;
  clientId: number;
  label: string;
  currency: ProjectCurrency;
}

export interface IAdminStatsSummary {
  earnedTotal: number;
  spentTotal: number;
  profitTotal: number;
  marginPercent: number | null;
}

export interface IAdminStatsSectionRow {
  name: string;
  earned: number;
  spent: number;
  profit: number;
  marginPercent: number | null;
  worksCount: number;
}

export interface IAdminStatsWorkRow {
  id: number;
  name: string;
  sectionName: string;
  projectId: number;
  clientId: number;
  clientName: string;
  projectLabel: string;
  earned: number;
  spent: number;
  profit: number;
  marginPercent: number | null;
  kind: 'loss' | 'low_margin' | 'profit';
}

export interface IAdminStats {
  projects: IAdminStatsProjectOption[];
  summary: IAdminStatsSummary;
  sections: IAdminStatsSectionRow[];
  topProfitable: IAdminStatsWorkRow[];
  losses: IAdminStatsWorkRow[];
  availableCurrencies: ProjectCurrency[];
  selectedCurrency: ProjectCurrency;
}

export interface IAdminStatsProjectMeta {
  projectId: number;
  clientId: number;
  clientName: string;
  projectLabel: string;
  number: string;
  name: string;
  address: string | null;
  status: ProjectStatus;
}

export interface IAdminStatsCountedLine {
  id: number;
  name: string;
  sectionName: string;
  projectId: number;
  clientId: number;
  clientName: string;
  projectLabel: string;
  done: boolean;
  price: number;
  spent: number;
}
