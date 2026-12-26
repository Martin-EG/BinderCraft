import { z } from 'zod';

import type { Binder } from '@bindercraft/domain';
import { coverColors } from '@bindercraft/domain';

const pocketIndex = z.number().int().nonnegative();

const placementSchema = z.object({
  id: z.string().min(1),
  type: z.literal('card'),
  position: z.object({ row: pocketIndex, column: pocketIndex }),
  cardId: z.string().min(1),
});

const faceSchema = z.object({
  id: z.string().min(1),
  placements: z.array(placementSchema),
});

export const binderSchema: z.ZodType<Binder> = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  templateKey: z.enum([
    'standard-9',
    'compact-6',
    'compact-4',
    'toploader-4',
    'toploader-9',
  ]),
  templateVersion: z.number().int().positive(),
  coverCardId: z.string().min(1).nullable().default(null),
  coverColor: z.enum(coverColors),
  hasCoverTitle: z.boolean().default(true),
  revision: z.number().int().nonnegative(),
  leaves: z
    .array(
      z.object({
        id: z.string().min(1),
        front: faceSchema.extend({ side: z.literal('front') }),
        back: faceSchema.extend({ side: z.literal('back') }),
      }),
    )
    .min(1),
});
