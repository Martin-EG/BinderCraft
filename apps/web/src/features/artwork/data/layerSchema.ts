import { z } from 'zod';

import { maskShapes, NO_MASK } from './maskOptions';
import { textFonts } from './textFonts';

const stateSchema = z.object({
  id: z.string(),
  name: z.string(),
  x: z.number(),
  y: z.number(),
  scale: z.number(),
  rotation: z.number(),
  opacity: z.number(),
  isVisible: z.boolean(),
  isLocked: z.boolean(),
  // Layers saved before pocket masks do not have this setting.
  pockets: z
    .array(z.object({ row: z.number(), column: z.number() }))
    .nullable()
    .default(null),
});

export const layerSchema = z.discriminatedUnion('kind', [
  stateSchema.extend({
    kind: z.literal('image'),
    assetId: z.string(),
    width: z.number(),
    height: z.number(),
    // Images saved before masks do not have these settings.
    mask: z.enum(maskShapes).default(NO_MASK.mask),
    maskX: z.number().default(NO_MASK.maskX),
    maskY: z.number().default(NO_MASK.maskY),
    maskZoom: z.number().default(NO_MASK.maskZoom),
  }),
  stateSchema.extend({
    kind: z.literal('text'),
    align: z.enum(['center', 'left', 'right']),
    color: z.string(),
    content: z.string(),
    font: z.enum(textFonts),
    isBold: z.boolean(),
  }),
  stateSchema.extend({ kind: z.literal('fill'), color: z.string() }),
]);
