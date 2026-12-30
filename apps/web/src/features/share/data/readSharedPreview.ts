import type { SupabaseClient } from '@supabase/supabase-js';

const SERVER_ERROR = 500;

const isServiceFailure = (error: { readonly status?: number | undefined } | null) =>
  error !== null && (error.status ?? SERVER_ERROR) >= SERVER_ERROR;

export const readSharedPreview = async (
  client: SupabaseClient,
  ownerId: string,
  assetId: string,
): Promise<Blob | null> => {
  const download = () =>
    client.storage.from('artwork').download(`${ownerId}/${assetId}/preview`);

  const first = await download();
  // A page does not ask again for a picture that failed, so one hiccup is retried here.
  const { data, error } = isServiceFailure(first.error) ? await download() : first;
  if (isServiceFailure(error)) throw error;
  return data;
};
