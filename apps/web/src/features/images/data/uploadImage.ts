import type { SupabaseClient } from '@supabase/supabase-js';
import { FunctionsHttpError } from '@supabase/supabase-js';

import type { ImageRole } from '@bindercraft/images';

import { ImageUploadError } from './ImageUploadError';

const readCode = async (response: Response): Promise<string> => {
  const body: { code?: string } | null = await response.json().catch(() => null);
  return body?.code ?? 'unavailable';
};

// Storage accepts new files only from this function, which checks them first.
export const uploadImage = async (
  client: SupabaseClient,
  assetId: string,
  role: ImageRole,
  image: Blob,
): Promise<void> => {
  const query = new URLSearchParams({ asset: assetId, role });
  const { error } = await client.functions.invoke(`store-image?${query}`, {
    body: image,
  });
  if (error instanceof FunctionsHttpError)
    throw new ImageUploadError(await readCode(error.context));
  if (error) throw error;
};
