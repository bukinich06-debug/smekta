import { NextResponse } from 'next/server';
import { requireSession, requireRole, errorResponse } from '@/app/api/shared/guards';
import { getEstimateFileSheets } from '@/services/estimate-import/getEstimateFileSheets';

export const runtime = 'nodejs';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.xlsx', '.pdf'];

interface IRouteContext {
  params: Promise<{ projectId: string }>;
}

export const POST = async (request: Request, context: IRouteContext) => {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const roleError = requireRole(session, 'ADMIN');
  if (roleError) return roleError;

  const { projectId } = await context.params;
  const id = parseInt(projectId, 10);
  if (isNaN(id)) return errorResponse('Неверный ID проекта', 400);

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) return errorResponse('Файл не загружен', 400);

    if (file.size > MAX_FILE_SIZE) {
      return errorResponse('Размер файла не должен превышать 5 МБ', 400);
    }

    const fileName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext));

    if (!hasValidExtension) {
      return errorResponse('Допустимые форматы файлов: .xlsx, .pdf', 400);
    }

    const arrayBuffer = await file.arrayBuffer();

    const isPdf = fileName.endsWith('.pdf');
    if (isPdf) {
      const bytes = new Uint8Array(arrayBuffer.slice(0, 4));
      const header = String.fromCharCode(...bytes);
      if (header !== '%PDF') {
        return errorResponse('Файл не является корректным PDF', 400);
      }
    }

    const fileType: 'xlsx' | 'pdf' = isPdf ? 'pdf' : 'xlsx';

    const result = await getEstimateFileSheets(id, session.user.id, arrayBuffer, fileType);

    if (!result.ok) {
      return errorResponse(result.error || 'Ошибка при чтении файла', 400);
    }

    return NextResponse.json(result.data);
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(`Ошибка при обработке файла: ${error.message}`, 500);
    }

    return errorResponse('Ошибка при обработке файла', 500);
  }
};
