import type { Content, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces';
import type { TProjectCurrency } from '@/lib/currency';
import { formatPdfDate, formatPdfMoney, formatPdfQty } from './formatMoney';

export interface IActPdfItem {
  name: string;
  unit: string;
  quantity: string;
  unitPrice: string;
  amount: number;
}

export interface IActPdfInput {
  number: string;
  date: Date;
  stage: string | null;
  statusLabel: string;
  comment: string | null;
  clientName: string;
  address: string | null;
  currency: TProjectCurrency;
  items: IActPdfItem[];
  totalAmount: number;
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

export const buildActPdfDoc = (input: IActPdfInput): TDocumentDefinitions => {
  const money = (value: number) => formatPdfMoney(value, input.currency);
  const qty = (value: string) => formatPdfQty(value);
  const price = (value: string) => formatPdfMoney(parseFloat(value) || 0, input.currency);
  const titleParts = [`Акт выполненных работ № ${input.number}`];
  if (input.stage?.trim()) titleParts.push(`Этап: ${input.stage.trim()}`);

  const headerLines: Content[] = [
    { text: titleParts[0], style: 'title' },
    {
      text: [
        { text: 'Дата: ', bold: true },
        formatPdfDate(input.date),
      ],
      margin: [0, 0, 0, 2],
    },
  ];

  if (input.stage?.trim()) {
    headerLines.push({
      text: [
        { text: 'Этап: ', bold: true },
        input.stage.trim(),
      ],
      margin: [0, 0, 0, 2],
    });
  }

  headerLines.push({
    text: [
      { text: 'Заказчик: ', bold: true },
      input.clientName || '—',
    ],
    margin: [0, 0, 0, 2],
  });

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
      { text: 'Статус: ', bold: true },
      input.statusLabel,
    ],
    margin: [0, 0, 0, 2],
  });

  if (input.comment?.trim()) {
    headerLines.push({
      text: [
        { text: 'Комментарий: ', bold: true },
        input.comment.trim(),
      ],
      margin: [0, 0, 0, 2],
    });
  }

  headerLines.push({ text: ' ', margin: [0, 0, 0, 8] });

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

  input.items.forEach((item, index) => {
    body.push([
      cell(String(index + 1), 'center'),
      cell(item.name),
      cell(item.unit, 'center'),
      cell(qty(item.quantity), 'right'),
      cell(price(item.unitPrice), 'right'),
      cell(money(item.amount), 'right'),
    ]);
  });

  body.push([
    {
      text: 'Итого по акту',
      bold: true,
      colSpan: 5,
      alignment: 'right',
      margin: [0, 4, 0, 4],
    },
    {},
    {},
    {},
    {},
    {
      text: money(input.totalAmount),
      bold: true,
      alignment: 'right',
      margin: [0, 4, 0, 4],
    },
  ]);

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
      {
        unbreakable: true,
        margin: [0, 36, 0, 0],
        stack: [
          { text: 'Подписи', bold: true, margin: [0, 0, 0, 16] },
          {
            text: 'Исполнитель: _______________ / _______________',
            margin: [0, 0, 0, 18],
          },
          {
            text: 'Заказчик:    _______________ / _______________',
          },
        ],
      },
    ],
    styles: {
      title: {
        fontSize: 15,
        bold: true,
        margin: [0, 0, 0, 10],
      },
    },
  };
};
