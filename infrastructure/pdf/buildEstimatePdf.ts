import type { Content, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces';
import type { TProjectCurrency } from '@/lib/currency';
import { formatPdfDate, formatPdfMoney, formatPdfQty } from './formatMoney';

export interface IEstimatePdfItem {
  name: string;
  unit: string;
  quantity: string;
  unitPrice: string;
}

export interface IEstimatePdfSection {
  name: string;
  items: IEstimatePdfItem[];
}

export interface IEstimatePdfInput {
  clientName: string;
  address: string | null;
  currency: TProjectCurrency;
  exportedAt: Date;
  sections: IEstimatePdfSection[];
  total: number;
  discountPercent: number | null;
  discountAmount: number;
  totalAfterDiscount: number;
}

const headerCell = (text: string, align: 'left' | 'right' | 'center' = 'left'): TableCell => ({
  text,
  bold: true,
  alignment: align,
  fillColor: '#f3f4f6',
  margin: [0, 3, 0, 3],
});

const cell = (text: string, align: 'left' | 'right' | 'center' = 'left'): TableCell => ({
  text,
  alignment: align,
  margin: [0, 2, 0, 2],
});

export const buildEstimatePdfDoc = (input: IEstimatePdfInput): TDocumentDefinitions => {
  const money = (value: number) => formatPdfMoney(value, input.currency);
  const qty = (value: string) => formatPdfQty(value);
  const price = (value: string) => formatPdfMoney(parseFloat(value) || 0, input.currency);
  const body: TableCell[][] = [
    [
      headerCell('№', 'center'),
      headerCell('Наименование'),
      headerCell('Ед.', 'center'),
      headerCell('Кол-во', 'right'),
      headerCell('Цена', 'right'),
      headerCell('Сумма', 'right'),
    ],
  ];

  let rowNo = 0;

  for (const section of input.sections) {
    if (section.items.length === 0) continue;

    body.push([
      {
        text: section.name,
        bold: true,
        colSpan: 6,
        fillColor: '#e5e7eb',
        margin: [0, 4, 0, 4],
      },
      {},
      {},
      {},
      {},
      {},
    ]);

    let sectionTotal = 0;

    for (const item of section.items) {
      rowNo += 1;
      const lineTotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0);
      sectionTotal += lineTotal;

      body.push([
        cell(String(rowNo), 'center'),
        cell(item.name),
        cell(item.unit, 'center'),
        cell(qty(item.quantity), 'right'),
        cell(price(item.unitPrice), 'right'),
        cell(money(lineTotal), 'right'),
      ]);
    }

    body.push([
      {
        text: `Итого по разделу «${section.name}»`,
        bold: true,
        colSpan: 5,
        alignment: 'right',
        margin: [0, 3, 0, 3],
      },
      {},
      {},
      {},
      {},
      cell(money(sectionTotal), 'right'),
    ]);
  }

  const headerLines: Content[] = [
    { text: 'Смета работ', style: 'title' },
    {
      text: [
        { text: 'Заказчик: ', bold: true },
        input.clientName || '—',
      ],
      margin: [0, 0, 0, 2],
    },
  ];

  if (input.address?.trim()) {
    headerLines.push({
      text: [
        { text: 'Адрес: ', bold: true },
        input.address.trim(),
      ],
      margin: [0, 0, 0, 2],
    });
  }

  headerLines.push({
    text: [
      { text: 'Дата выгрузки: ', bold: true },
      formatPdfDate(input.exportedAt),
    ],
    margin: [0, 0, 0, 12],
  });

  const totals: Content[] = [
    {
      columns: [
        { text: 'Итого по смете', bold: true, alignment: 'right' },
        { text: money(input.total), bold: true, alignment: 'right', width: 110 },
      ],
      margin: [0, 12, 0, 4],
    },
  ];

  if (input.discountPercent !== null && input.discountPercent > 0) {
    totals.push({
      columns: [
        { text: `Скидка ${input.discountPercent}%`, alignment: 'right' },
        { text: `−${money(input.discountAmount)}`, alignment: 'right', width: 110 },
      ],
      margin: [0, 0, 0, 4],
    });
    totals.push({
      columns: [
        { text: 'Итого со скидкой', bold: true, alignment: 'right' },
        { text: money(input.totalAfterDiscount), bold: true, alignment: 'right', width: 110 },
      ],
      margin: [0, 0, 0, 0],
    });
  }

  return {
    content: [
      ...headerLines,
      {
        table: {
          headerRows: 1,
          widths: [28, '*', 36, 50, 70, 75],
          body,
          dontBreakRows: true,
        },
        layout: {
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
          hLineColor: () => '#d1d5db',
          vLineColor: () => '#d1d5db',
        },
      },
      ...totals,
    ],
    styles: {
      title: {
        fontSize: 16,
        bold: true,
        margin: [0, 0, 0, 10],
      },
    },
  };
};
