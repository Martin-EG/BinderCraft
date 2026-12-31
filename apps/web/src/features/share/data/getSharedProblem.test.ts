import { describe, expect, it } from 'vitest';

import { getSharedProblem } from './getSharedProblem';
import { TooManyRequestsError } from './TooManyRequestsError';

describe('getSharedProblem', () => {
  it('names why a shared binder cannot be shown', () => {
    expect(getSharedProblem(null, null)).toBe('unavailable');
    expect(getSharedProblem(undefined, new TooManyRequestsError())).toBe('busy');
    expect(getSharedProblem(undefined, new Error('Offline'))).toBe('failed');
  });
});
