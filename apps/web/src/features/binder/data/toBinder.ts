import { z } from 'zod';

import { binderSchema } from '@bindercraft/contracts';
import type { Binder } from '@bindercraft/domain';

const faceRowSchema = z.object({
  id: z.string(),
  side: z.enum(['front', 'back']),
  placements: z.array(
    z.object({
      id: z.string(),
      row: z.number(),
      column: z.number(),
      userCardId: z.string().nullable(),
      sampleCardKey: z.string().nullable(),
    }),
  ),
});

const binderRowSchema = z.looseObject({
  leaves: z.array(
    z.object({ id: z.string(), sortOrder: z.number(), faces: z.array(faceRowSchema) }),
  ),
});

const toFace = ({ id, placements, side }: z.infer<typeof faceRowSchema>) => ({
  id,
  side,
  placements: placements.map(
    ({ column, id: placementId, row, sampleCardKey, userCardId }) => ({
      id: placementId,
      type: 'card',
      position: { row, column },
      cardId: userCardId ?? sampleCardKey,
    }),
  ),
});

export const toBinder = (row: unknown): Binder => {
  const { leaves, ...binder } = binderRowSchema.parse(row);
  return binderSchema.parse({
    ...binder,
    leaves: leaves
      .toSorted((first, second) => first.sortOrder - second.sortOrder)
      .map(({ faces, id }) => ({
        id,
        ...Object.fromEntries(faces.map((face) => [face.side, toFace(face)])),
      })),
  });
};
