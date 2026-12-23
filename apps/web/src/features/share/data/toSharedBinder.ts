import { z } from 'zod';

import { toDesign } from '@features/artwork/data/toDesign';
import { toBinder } from '@features/binder/data/toBinder';
import { toCard } from '@features/binder/data/toCard';

import type { SharedBinder } from '../types/share';

const cardRowSchema = z.looseObject({
  catalogCardId: z.string().nullable(),
  catalogImageUrl: z.string().nullable(),
  catalogLanguage: z.string().nullable(),
  catalogProvider: z.string().nullable(),
  photoAssetId: z.string().nullable(),
  photoHorizontal: z.number().nullable(),
  photoVertical: z.number().nullable(),
  photoZoom: z.number().nullable(),
});

const contentSchema = z.object({
  binder: z.unknown(),
  cards: z.array(cardRowSchema),
  designs: z.array(z.unknown()),
  previewUrls: z.record(z.string(), z.string()),
});

export const toSharedBinder = (content: unknown): SharedBinder => {
  const { binder, cards, designs, previewUrls } = contentSchema.parse(content);
  return {
    binder: toBinder(binder),
    cards: cards.map(toCard),
    designs: designs.map(toDesign),
    previewUrls,
  };
};
