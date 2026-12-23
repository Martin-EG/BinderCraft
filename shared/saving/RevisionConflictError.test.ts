import { describe, expect, it } from 'vitest';

import { RevisionConflictError } from './RevisionConflictError';

describe('RevisionConflictError', () => {
  it('is distinguishable from other failures', () => {
    expect(new RevisionConflictError()).toBeInstanceOf(RevisionConflictError);
    expect(new RevisionConflictError().name).toBe('RevisionConflictError');
  });
});
