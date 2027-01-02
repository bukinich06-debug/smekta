import { roundMoney } from '@/domain/finance/helpers/roundMoney';
import type {
  IAdminStats,
  IAdminStatsCountedLine,
  IAdminStatsProjectOption,
  IAdminStatsSectionRow,
  IAdminStatsWorkRow,
} from '../types';

const EXTRA_SECTION = 'Допработы';
const TOP_LIMIT = 10;
const LOW_MARGIN_PERCENT = 20;

const marginOf = (earned: number, profit: number): number | null =>
  earned > 0 ? roundMoney((profit / earned) * 100) : null;

const toWorkRow = (line: IAdminStatsCountedLine): IAdminStatsWorkRow => {
  const earned = line.price;
  const spent = line.spent;
  const profit = roundMoney(earned - spent);
  const marginPercent = marginOf(earned, profit);

  let kind: IAdminStatsWorkRow['kind'] = 'profit';
  if (profit < 0) kind = 'loss';
  else if (marginPercent !== null && marginPercent < LOW_MARGIN_PERCENT) kind = 'low_margin';

  return {
    id: line.id,
    name: line.name,
    sectionName: line.sectionName,
    projectId: line.projectId,
    clientId: line.clientId,
    clientName: line.clientName,
    projectLabel: line.projectLabel,
    earned: roundMoney(earned),
    spent: roundMoney(spent),
    profit,
    marginPercent,
    kind,
  };
};

const buildSections = (lines: IAdminStatsCountedLine[]): IAdminStatsSectionRow[] => {
  const groups = new Map<string, { name: string; earned: number; spent: number; worksCount: number }>();

  for (const line of lines) {
    const displayName = line.sectionName.trim() || EXTRA_SECTION;
    const key = displayName.toLowerCase();
    const earned = line.price;
    const current = groups.get(key);

    if (!current) {
      groups.set(key, {
        name: displayName,
        earned,
        spent: line.spent,
        worksCount: 1,
      });
      continue;
    }

    current.earned += earned;
    current.spent += line.spent;
    current.worksCount += 1;
  }

  return Array.from(groups.values())
    .map((group) => {
      const earned = roundMoney(group.earned);
      const spent = roundMoney(group.spent);
      const profit = roundMoney(earned - spent);
      return {
        name: group.name,
        earned,
        spent,
        profit,
        marginPercent: marginOf(earned, profit),
        worksCount: group.worksCount,
      };
    })
    .sort((a, b) => b.profit - a.profit || a.name.localeCompare(b.name, 'ru'));
};

const buildTopProfitable = (rows: IAdminStatsWorkRow[]): IAdminStatsWorkRow[] =>
  rows
    .filter((row) => row.profit > 0)
    .sort((a, b) => b.profit - a.profit || a.name.localeCompare(b.name, 'ru'))
    .slice(0, TOP_LIMIT);

const buildLosses = (rows: IAdminStatsWorkRow[]): IAdminStatsWorkRow[] => {
  const negative = rows
    .filter((row) => row.profit < 0)
    .sort((a, b) => a.profit - b.profit || a.name.localeCompare(b.name, 'ru'));

  if (negative.length >= TOP_LIMIT) return negative.slice(0, TOP_LIMIT);

  const lowMargin = rows
    .filter(
      (row) =>
        row.profit >= 0 &&
        row.marginPercent !== null &&
        row.marginPercent < LOW_MARGIN_PERCENT
    )
    .sort(
      (a, b) =>
        (a.marginPercent ?? 100) - (b.marginPercent ?? 100) || a.name.localeCompare(b.name, 'ru')
    );

  return [...negative, ...lowMargin].slice(0, TOP_LIMIT);
};

export const computeSaldoAnalytics = (
  projects: IAdminStatsProjectOption[],
  lines: IAdminStatsCountedLine[]
): IAdminStats => {
  const workRows = lines.map(toWorkRow);

  let earnedTotal = 0;
  let spentTotal = 0;

  for (const line of lines) {
    earnedTotal += line.price;
    spentTotal += line.spent;
  }

  earnedTotal = roundMoney(earnedTotal);
  spentTotal = roundMoney(spentTotal);
  const profitTotal = roundMoney(earnedTotal - spentTotal);

  return {
    projects,
    summary: {
      earnedTotal,
      spentTotal,
      profitTotal,
      marginPercent: marginOf(earnedTotal, profitTotal),
    },
    sections: buildSections(lines),
    topProfitable: buildTopProfitable(workRows),
    losses: buildLosses(workRows),
    availableCurrencies: [],
    selectedCurrency: 'RUB',
  };
};

export const EXTRA_WORKS_SECTION_NAME = EXTRA_SECTION;
