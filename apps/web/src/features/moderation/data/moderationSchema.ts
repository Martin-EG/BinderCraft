import { z } from 'zod';

import { REPORT_REASONS } from '@features/common/data/reportReasons';

const binder = { binderId: z.string(), ownerEmail: z.string().nullable() };

const report = z.object({
  createdAt: z.string(),
  details: z.string(),
  id: z.number(),
  reason: z.enum(REPORT_REASONS),
});

export const moderationSchema = z.object({
  blocked: z.array(
    z.object({ ...binder, binderName: z.string(), blockedAt: z.string() }),
  ),
  cases: z.array(
    z.object({
      ...binder,
      binderName: z.string(),
      // Only a link of this site, because the panel opens it.
      link: z.string().startsWith('/share#'),
      reports: z.array(report),
    }),
  ),
  decisions: z.array(
    z.object({
      action: z.enum(['block', 'dismiss', 'unblock']),
      actorEmail: z.string().nullable(),
      binderId: z.string(),
      binderName: z.string().nullable(),
      createdAt: z.string(),
      id: z.number(),
      isFromEditor: z.boolean(),
      reportCount: z.number(),
    }),
  ),
});
