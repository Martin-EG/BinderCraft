import type { SharedProblem } from '../types/share';
import { TooManyRequestsError } from './TooManyRequestsError';

export const getSharedProblem = (
  shared: null | undefined,
  error: Error | null,
): SharedProblem => {
  if (shared === null) return 'unavailable';
  return error instanceof TooManyRequestsError ? 'busy' : 'failed';
};
