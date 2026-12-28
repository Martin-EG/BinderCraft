import { waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { accountRepository } from '../data/accountRepository';
import { useAccountEmail } from './useAccountEmail';

afterEach(() => vi.restoreAllMocks());

it('reads the email of the account', async () => {
  vi.spyOn(accountRepository, 'getEmail').mockResolvedValue('me@example.com');
  const { result } = renderFeatureHook(() => useAccountEmail());

  expect(result.current).toBeNull();
  await waitFor(() => expect(result.current).toBe('me@example.com'));
});
