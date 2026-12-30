import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { createPreviewUrl } from './createPreviewUrl';

const rowSchema = z
  .looseObject({
    binder: z.looseObject({ id: z.string() }),
    previews: z.array(z.object({ assetId: z.string(), path: z.string() })),
  })
  .nullable();

export const readSharedBinder = async (client: SupabaseClient, token: string) => {
  const { data, error } = await client.rpc('get_shared_binder', { token });
  if (error) throw error;
  const row = rowSchema.parse(data);
  if (!row) return null;

  const { previews, ...content } = row;
  const binderId = content.binder.id;
  const previewUrls = Object.fromEntries(
    previews.map(({ assetId }) => [assetId, createPreviewUrl(binderId, assetId)]),
  );
  const ownerId = previews[0]?.path.split('/')[0] ?? null;
  return { binderId, content: { ...content, previewUrls }, ownerId };
};
