import { z } from 'zod';

import type { Card } from '@bindercraft/domain';

export const cardSchema: z.ZodType<Card> = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  setName: z.string().trim().max(80),
  collectorNumber: z.string().trim().max(20),
});
