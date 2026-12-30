import type { SharedBinder } from '../types/share';
import { shareTokenSchema } from './shareTokenSchema';
import { TooManyRequestsError } from './TooManyRequestsError';
import { toSharedBinder } from './toSharedBinder';

const NOT_FOUND = 404;
const TOO_MANY_REQUESTS = 429;

export const fetchSharedBinder = async (token: string): Promise<SharedBinder | null> => {
  if (!shareTokenSchema.safeParse(token).success) return null;
  const response = await fetch('/api/shared-binder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  if (response.status === NOT_FOUND) return null;
  if (response.status === TOO_MANY_REQUESTS) throw new TooManyRequestsError();
  if (!response.ok) throw new Error('Shared binder could not be loaded');
  return toSharedBinder(await response.json());
};
