import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

const PREVIEW_URL_SECONDS = 600;

const rowSchema = z
  .looseObject({ previews: z.array(z.object({ assetId: z.string(), path: z.string() })) })
  .nullable();

const signPreviews = async (client: SupabaseClient, paths: string[]) => {
  if (paths.length === 0) return [];
  const { data, error } = await client.storage
    .from('artwork')
    .createSignedUrls(paths, PREVIEW_URL_SECONDS);
  if (error) throw error;
  return data;
};

export const readSharedBinder = async (client: SupabaseClient, token: string) => {
  const { data, error } = await client.rpc('get_shared_binder', { token });
  if (error) throw error;
  const row = rowSchema.parse(data);
  if (!row) return null;

  const { previews, ...content } = row;
  const signed = await signPreviews(
    client,
    previews.map(({ path }) => path),
  );
  const previewUrls = Object.fromEntries(
    previews.flatMap(({ assetId }, index) => {
      const url = signed[index]?.signedUrl;
      return url ? [[assetId, url]] : [];
    }),
  );
  return { ...content, previewUrls };
};
