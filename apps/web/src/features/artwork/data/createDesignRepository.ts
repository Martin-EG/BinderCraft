import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { RevisionConflictError } from '@features/binder/data/RevisionConflictError';

import type { DesignRepository, FaceDesign } from '../types/design';

const CONFLICT_CODE = 'PT409';
// All columns are read so that designs still open before the layers migration.
const DESIGN_COLUMNS =
  '*, faceId:page_face_id, assetId:asset_id, width:pixel_width, height:pixel_height, gapMode:gap_mode' as const;

const layerSchema = z.object({
  id: z.string(),
  kind: z.literal('image'),
  assetId: z.string(),
  name: z.string(),
  width: z.number(),
  height: z.number(),
  x: z.number(),
  y: z.number(),
  scale: z.number(),
  rotation: z.number(),
  opacity: z.number(),
  isVisible: z.boolean(),
  isLocked: z.boolean(),
});

const designRowSchema = z.object({
  id: z.string(),
  faceId: z.string(),
  assetId: z.string(),
  width: z.number(),
  height: z.number(),
  region: z.array(z.object({ row: z.number(), column: z.number() })),
  gapMode: z.enum(['continuous', 'compensated']),
  zoom: z.number(),
  horizontal: z.number(),
  vertical: z.number(),
  layers: z
    .array(layerSchema)
    .nullish()
    .transform((layers) => layers ?? null),
  revision: z.number(),
});

const toDesign = (row: unknown): FaceDesign => {
  const { horizontal, vertical, zoom, ...design } = designRowSchema.parse(row);
  return { ...design, framing: { horizontal, vertical, zoom } };
};

export const createDesignRepository = (
  getClient: () => SupabaseClient,
): DesignRepository => ({
  list: async (binderId) => {
    const { data, error } = await getClient()
      .from('face_designs')
      .select(DESIGN_COLUMNS)
      .eq('binder_id', binderId)
      .order('created_at');
    if (error) throw error;
    return data.map(toDesign);
  },
  remove: async (designId) => {
    const { error } = await getClient().from('face_designs').delete().eq('id', designId);
    if (error) throw error;
  },
  save: async (saved) => {
    const { framing, ...design } = saved;
    const { data, error } = await getClient().rpc('save_face_design', {
      design: { ...design, ...framing },
    });
    if (error?.code === CONFLICT_CODE) throw new RevisionConflictError();
    if (error) throw error;
    return { ...saved, revision: z.number().int().positive().parse(data) };
  },
});
