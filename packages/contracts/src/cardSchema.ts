import { z } from 'zod';

import type { Card } from '@bindercraft/domain';

const CATALOG_IMAGE_URL = /^https:\/\/assets\.tcgdex\.net\/[A-Za-z0-9._/-]+$/;

const catalogReferenceSchema = z.object({
  provider: z.literal('tcgdex'),
  cardId: z.string().min(1).max(64),
  language: z.enum(['en', 'es', 'ja']),
  imageUrl: z.string().max(200).regex(CATALOG_IMAGE_URL).nullable(),
});

const percentSchema = z.number().int().min(0).max(100);
const cardPhotoSchema = z.object({
  assetId: z.string().min(1),
  framing: z.object({
    zoom: z.number().int().min(100).max(400),
    horizontal: percentSchema,
    vertical: percentSchema,
  }),
});

export const cardSchema: z.ZodType<Card> = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  setName: z.string().trim().max(80),
  collectorNumber: z.string().trim().max(20),
  game: z.string().trim().max(40).optional(),
  catalog: catalogReferenceSchema.optional(),
  photo: cardPhotoSchema.optional(),
});
