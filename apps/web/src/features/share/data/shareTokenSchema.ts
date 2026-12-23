import { z } from 'zod';

export const shareTokenSchema = z.string().regex(/^[0-9a-f]{64}$/);
