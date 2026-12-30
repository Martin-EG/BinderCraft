import { z } from 'zod';

import { isWaitlistEmail } from './isWaitlistEmail';

// Change it when the text that people accept in the form changes.
export const CONSENT_VERSION = '2026-12';

export const waitlistSchema = z.object({
  email: z.string().trim().refine(isWaitlistEmail),
  locale: z.enum(['en', 'es']),
  trap: z.string(),
});
