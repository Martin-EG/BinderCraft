import { z } from 'zod';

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
});

export const layerSchema = z.discriminatedUnion('kind', [
  stateSchema.extend({
    kind: z.literal('image'),
    assetId: z.string(),
    width: z.number(),
    height: z.number(),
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
