import 'server-only';

import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';

pdfMake.addVirtualFileSystem(pdfFonts);
pdfMake.setFonts({
  Roboto: {
    normal: 'Roboto-Regular.ttf',
    bold: 'Roboto-Medium.ttf',
    italics: 'Roboto-Italic.ttf',
    bolditalics: 'Roboto-MediumItalic.ttf',
  },
});

export const createPdfBuffer = async (doc: TDocumentDefinitions): Promise<Buffer> => {
  const pdf = pdfMake.createPdf({
    ...doc,
    defaultStyle: {
      font: 'Roboto',
      fontSize: 9,
      ...(doc.defaultStyle || {}),
    },
    pageSize: doc.pageSize || 'A4',
    pageMargins: doc.pageMargins || [40, 40, 40, 40],
  });

  const buffer = await pdf.getBuffer();
  return Buffer.from(buffer);
};
