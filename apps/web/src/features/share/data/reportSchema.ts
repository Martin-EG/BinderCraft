import { z } from 'zod';

import { REPORT_REASONS } from '@features/common/data/reportReasons';

import { shareTokenSchema } from './shareTokenSchema';

export const REPORT_DETAILS_LENGTH = 1000;

export const reportSchema = z.object({
  details: z.string().max(REPORT_DETAILS_LENGTH),
  reason: z.enum(REPORT_REASONS),
  token: shareTokenSchema,
});
