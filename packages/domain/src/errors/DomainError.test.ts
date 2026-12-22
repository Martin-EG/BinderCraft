import { describe, expect, it } from 'vitest';

import { DomainError } from './DomainError';

describe('DomainError', () => {
  it('exposes a machine-readable code', () => {
    const error = new DomainError('POCKET_OCCUPIED');

    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({ name: 'DomainError', code: 'POCKET_OCCUPIED' });
  });
});
