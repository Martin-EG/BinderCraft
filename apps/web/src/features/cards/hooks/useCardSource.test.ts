import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { accountCardSource } from '../data/accountCardSource';
import { useCardSource } from './useCardSource';

it('reads from the account unless another source is provided', () => {
  expect(renderHook(() => useCardSource()).result.current).toBe(accountCardSource);
});
