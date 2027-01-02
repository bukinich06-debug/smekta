import 'server-only';

import { clientRepository } from '@/data/clients';
import type { ICreateClientInput, IClientWithProject } from '@/domain/clients';
import { validateCreateClient } from '@/domain/clients';

interface ICreateClientResult {
  ok: boolean;
  error?: string;
  client?: IClientWithProject;
}

export const createClient = async (input: ICreateClientInput, userId: number): Promise<ICreateClientResult> => {
  const projectName = input.projectName.trim();
  const normalized: ICreateClientInput = {
    ...input,
    projectName,
    fullName: input.fullName.trim() || projectName,
    phone: input.phone.trim(),
    email: input.email.trim(),
    address: input.address.trim(),
  };

  const errors = validateCreateClient(normalized);
  if (errors.length > 0) return { ok: false, error: errors.join('; ') };

  try {
    const client = await clientRepository.create(normalized, userId);
    return { ok: true, client };
  } catch (err) {
    console.error('Ошибка при создании заказчика:', err);
    return { ok: false, error: 'Не удалось создать заказчика. Попробуйте ещё раз.' };
  }
};
