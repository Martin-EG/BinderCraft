import type { SupabaseClient } from '@supabase/supabase-js';

const SERVER_ERROR = 500;

export const readSharedPreview = async (
  client: SupabaseClient,
  ownerId: string,
  assetId: string,
): Promise<Blob | null> => {
  const { data, error } = await client.storage
    .from('artwork')
    .download(`${ownerId}/${assetId}/preview`);
  if (!error) return data;
  if ((error.status ?? SERVER_ERROR) >= SERVER_ERROR) throw error;
  return null;
};
