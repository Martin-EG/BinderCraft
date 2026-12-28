import { z } from 'zod';

import { shareTokenSchema } from './shareTokenSchema';

export const REPORT_DETAILS_LENGTH = 1000;

export const reportSchema = z.object({
  details: z.string().max(REPORT_DETAILS_LENGTH),
  reason: z.enum(['inappropriate', 'other', 'personal', 'rights']),
  token: shareTokenSchema,
});
