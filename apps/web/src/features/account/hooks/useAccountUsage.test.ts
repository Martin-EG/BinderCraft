import { waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { accountRepository } from '../data/accountRepository';
import { testUsage } from '../testing/testUsage';
import { useAccountUsage } from './useAccountUsage';

afterEach(() => vi.restoreAllMocks());

it('reads the usage of the account', async () => {
  vi.spyOn(accountRepository, 'getUsage').mockResolvedValue(testUsage);
  const { result } = renderFeatureHook(() => useAccountUsage());

  await waitFor(() => expect(result.current.data).toEqual(testUsage));
});
