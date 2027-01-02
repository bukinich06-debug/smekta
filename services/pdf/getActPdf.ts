import 'server-only';

import type { IAuthUser } from '@/domain/auth';
import { getActStatusLabel } from '@/domain/acts';
import { actRepository } from '@/data/acts';
import { getProjectPdfMeta } from '@/data/pdf/projectPdfMeta';
import { buildActPdfDoc } from '@/infrastructure/pdf/buildActPdf';
import { createPdfBuffer } from '@/infrastructure/pdf/pdfPrinter';
import { assertProjectPdfAccess } from '@/services/pdf/helpers/assertProjectPdfAccess';

interface IResult {
  ok: boolean;
  data?: Buffer;
  filename?: string;
  error?: string;
  status?: number;
}

const CLIENT_VISIBLE = new Set(['SENT', 'SIGNED']);

export const getActPdf = async (
  projectId: number,
  actId: number,
  user: IAuthUser
): Promise<IResult> => {
  const access = await assertProjectPdfAccess(user, projectId);
  if (!access.ok) return { ok: false, error: access.error, status: access.status };

  const act = await actRepository.getById(actId);
  if (!act || act.projectId !== projectId)
    return { ok: false, error: 'Акт не найден', status: 404 };

  if (user.role === 'CLIENT' && !CLIENT_VISIBLE.has(act.status))
    return { ok: false, error: 'Акт недоступен', status: 403 };

  const meta = await getProjectPdfMeta(projectId);
  if (!meta) return { ok: false, error: 'Проект не найден', status: 404 };

  const buffer = await createPdfBuffer(
    buildActPdfDoc({
      number: act.number,
      date: act.date,
      stage: act.stage,
      statusLabel: getActStatusLabel(act.status),
      comment: act.comment,
      clientName: meta.clientName,
      address: meta.address,
      currency: meta.currency,
      items: act.items.map((item) => ({
        name: item.name,
        unit: item.unit,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: item.amount,
      })),
      totalAmount: act.totalAmount,
    })
  );

  return {
    ok: true,
    data: buffer,
    filename: `act-${act.id}.pdf`,
  };
};
