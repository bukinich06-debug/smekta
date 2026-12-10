import { revalidatePath } from 'next/cache';

export const revalidateSaldoPaths = () => {
  revalidatePath('/admin/clients', 'page');
  revalidatePath('/admin/clients/[id]', 'page');
};
