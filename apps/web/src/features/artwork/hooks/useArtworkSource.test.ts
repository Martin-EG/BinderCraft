import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { accountArtworkSource } from '../data/accountArtworkSource';
import { useArtworkSource } from './useArtworkSource';

it('reads from the account unless another source is provided', () => {
  expect(renderHook(() => useArtworkSource()).result.current).toBe(accountArtworkSource);
});
