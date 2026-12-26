import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { getCoverCardId } from './getCoverCardId';

const binder = buildBinder([{ back: [[0, 0, 'a']] }]);

describe('getCoverCardId', () => {
  it('returns the featured card while it is in the binder', () => {
    expect(getCoverCardId({ ...binder, coverCardId: 'a' })).toBe('a');
  });

  it.each([null, 'removed'])('returns no card for %s', (coverCardId) => {
    expect(getCoverCardId({ ...binder, coverCardId })).toBeNull();
  });
});
