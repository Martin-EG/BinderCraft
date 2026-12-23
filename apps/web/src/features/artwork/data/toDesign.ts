import { z } from 'zod';

import type { FaceDesign } from '../types/design';
import { layerSchema } from './layerSchema';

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

export const toDesign = (row: unknown): FaceDesign => {
  const { horizontal, vertical, zoom, ...design } = designRowSchema.parse(row);
  return { ...design, framing: { horizontal, vertical, zoom } };
};
