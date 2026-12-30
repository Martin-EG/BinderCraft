import { z } from 'zod';

import type { LegalContact } from '../types/contact';

type Environment = Readonly<Record<string, string | undefined>>;

export const getLegalContact = (
  environment: Environment = process.env,
): LegalContact => ({
  operator: environment.OPERATOR_NAME?.trim() || null,
  supportEmail: z.email().safeParse(environment.SUPPORT_EMAIL?.trim()).data ?? null,
});
