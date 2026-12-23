import { waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { fetchSharedBinder } from '../data/fetchSharedBinder';
import { testShared, testToken } from '../testing/sharedFixture';
import { useSharedBinder } from './useSharedBinder';

vi.mock('../data/fetchSharedBinder', () => ({ fetchSharedBinder: vi.fn() }));

it('loads the binder behind a token', async () => {
  vi.mocked(fetchSharedBinder).mockResolvedValue(testShared);
  const { result } = renderFeatureHook(() => useSharedBinder(testToken));

  await waitFor(() => expect(result.current.data).toEqual(testShared));
  expect(fetchSharedBinder).toHaveBeenCalledExactlyOnceWith(testToken);
});
