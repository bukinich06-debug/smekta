import 'server-only';

import type { IAuthUser } from '@/domain/auth';
import { estimateRepository } from '@/data/estimates';
import { getProjectPdfMeta } from '@/data/pdf/projectPdfMeta';
import { buildEstimatePdfDoc } from '@/infrastructure/pdf/buildEstimatePdf';
import { createPdfBuffer } from '@/infrastructure/pdf/pdfPrinter';
import { assertProjectPdfAccess } from '@/services/pdf/helpers/assertProjectPdfAccess';

interface IResult {
  ok: boolean;
  data?: Buffer;
  filename?: string;
  error?: string;
  status?: number;
}

export const getEstimatePdf = async (projectId: number, user: IAuthUser): Promise<IResult> => {
  const access = await assertProjectPdfAccess(user, projectId);
  if (!access.ok) return { ok: false, error: access.error, status: access.status };

  const meta = await getProjectPdfMeta(projectId);
  if (!meta) return { ok: false, error: 'Проект не найден', status: 404 };

  const estimate = await estimateRepository.getClientVisibleByProjectId(projectId);

  const buffer = await createPdfBuffer(
    buildEstimatePdfDoc({
      clientName: meta.clientName,
      address: meta.address,
      currency: meta.currency,
      exportedAt: new Date(),
      sections: estimate.sections.map((section) => ({
        name: section.name,
        items: section.items.map((item) => ({
          name: item.name,
          unit: item.unit,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      })),
      total: estimate.total,
      discountPercent: estimate.discountPercent,
      discountAmount: estimate.discountAmount,
      totalAfterDiscount: estimate.totalAfterDiscount,
    })
  );

  return {
    ok: true,
    data: buffer,
    filename: `smeta-project-${projectId}.pdf`,
  };
};
