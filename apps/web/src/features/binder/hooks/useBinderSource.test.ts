import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { accountSource } from '../data/accountSource';
import { useBinderSource } from './useBinderSource';

it('reads from the account unless another source is provided', () => {
  expect(renderHook(() => useBinderSource()).result.current).toBe(accountSource);
});
