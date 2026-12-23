import { expect, it } from 'vitest';

import { shareRepository } from './shareRepository';

it('offers every share operation', () => {
  expect(shareRepository).toEqual({
    createToken: expect.any(Function),
    getStatus: expect.any(Function),
    setActive: expect.any(Function),
  });
});
