import { isExtraWorkDone } from '@/domain/extra-works';
import { roundMoney } from '@/domain/finance/helpers/roundMoney';
import { applyEstimateLineDiscount } from './applyEstimateDiscount';
import type {
  IComputeSaldoInput,
  IProjectSaldo,
  ISaldoBlockTotals,
  ISaldoEstimateSection,
  ISaldoLine,
  ISaldoLineExpense,
  ISaldoMovement,
  ISaldoSummary,
} from '../types';

const mapExpenses = (
  expenses: IComputeSaldoInput['expenses'],
  predicate: (row: IComputeSaldoInput['expenses'][number]) => boolean
): ISaldoLineExpense[] =>
  expenses
    .filter(predicate)
    .map((row) => ({
      id: row.id,
      date: row.date,
      amount: roundMoney(row.amount),
      comment: row.comment,
    }))
    .sort((a, b) => {
      const byDate = b.date.getTime() - a.date.getTime();
      if (byDate !== 0) return byDate;
      return b.id - a.id;
    });

const sumSpent = (expenses: ISaldoLineExpense[]): number =>
  roundMoney(expenses.reduce((sum, row) => sum + row.amount, 0));

const buildLineDiff = (done: boolean, price: number, spent: number, hasExpenses: boolean): number | null => {
  if (!done && !hasExpenses) return null;
  return roundMoney(price - spent);
};

const countsInTotals = (line: ISaldoLine): boolean => line.done || line.expenses.length > 0;

const blockTotals = (lines: ISaldoLine[]): ISaldoBlockTotals => {
  let price = 0;
  let spent = 0;

  for (const line of lines) {
    if (!countsInTotals(line)) continue;
    price += line.price;
    spent += line.spent;
  }

  return {
    price: roundMoney(price),
    spent: roundMoney(spent),
    diff: roundMoney(price - spent),
  };
};

const buildSummary = (estimateLines: ISaldoLine[], extraLines: ISaldoLine[], spentFact: number): ISaldoSummary => {
  let receivedDone = 0;

  for (const line of [...estimateLines, ...extraLines]) {
    if (countsInTotals(line)) receivedDone += line.price;
  }

  receivedDone = roundMoney(receivedDone);
  const inPocket = roundMoney(receivedDone - spentFact);
  const marginPercent =
    receivedDone > 0 ? roundMoney((inPocket / receivedDone) * 100) : null;

  return { receivedDone, spentFact, inPocket, marginPercent };
};

export const computeSaldo = (input: IComputeSaldoInput): IProjectSaldo => {
  const discountPercent =
    input.discountPercent !== null && input.discountPercent > 0 ? input.discountPercent : null;

  const estimateSections: ISaldoEstimateSection[] = input.estimateSections
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
    .map((section) => {
      const lines = section.items
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
        .map((item) => {
          const expenses = mapExpenses(input.expenses, (row) => row.estimateItemId === item.id);
          const price = applyEstimateLineDiscount(item.quantity, item.unitPrice, discountPercent);
          const spent = sumSpent(expenses);
          const done = item.hasActItem;

          return {
            id: item.id,
            name: item.name,
            done,
            price,
            spent,
            diff: buildLineDiff(done, price, spent, expenses.length > 0),
            expenses,
          };
        });

      return { id: section.id, name: section.name, lines };
    });

  const estimateLines = estimateSections.flatMap((section) => section.lines);

  const extraWorks: ISaldoLine[] = input.extraWorks
    .slice()
    .sort((a, b) => b.date.getTime() - a.date.getTime() || b.id - a.id)
    .flatMap((work) => {
      const expenses = mapExpenses(input.expenses, (row) => row.extraWorkId === work.id);
      if (work.status === 'REJECTED' && expenses.length === 0) return [];

      const price = roundMoney(Number(work.quantity) * Number(work.unitPrice));
      const spent = sumSpent(expenses);
      const done = isExtraWorkDone(work.status);

      return [
        {
          id: work.id,
          name: work.description,
          done,
          price,
          spent,
          diff: buildLineDiff(done, price, spent, expenses.length > 0),
          expenses,
        },
      ];
    });

  const spentFact = roundMoney(input.expenses.reduce((sum, row) => sum + Number(row.amount), 0));
  const nameByEstimateId = new Map(estimateLines.map((line) => [line.id, line.name]));
  const nameByExtraId = new Map(extraWorks.map((line) => [line.id, line.name]));

  const movements: ISaldoMovement[] = input.expenses
    .slice()
    .sort((a, b) => {
      const byDate = b.date.getTime() - a.date.getTime();
      if (byDate !== 0) return byDate;
      return b.id - a.id;
    })
    .map((row) => {
      const workName =
        (row.estimateItemId !== null ? nameByEstimateId.get(row.estimateItemId) : undefined) ??
        (row.extraWorkId !== null ? nameByExtraId.get(row.extraWorkId) : undefined) ??
        '—';

      return {
        id: row.id,
        date: row.date,
        workName,
        comment: row.comment,
        amount: roundMoney(row.amount),
      };
    });

  return {
    projectId: input.projectId,
    discountPercent,
    summary: buildSummary(estimateLines, extraWorks, spentFact),
    estimateSections,
    estimateTotals: blockTotals(estimateLines),
    extraWorks,
    extraTotals: blockTotals(extraWorks),
    movements,
  };
};
