import { act, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { reportSharedBinder } from '../data/reportSharedBinder';
import { testToken } from '../testing/sharedFixture';
import { useReportBinder } from './useReportBinder';

vi.mock('../data/reportSharedBinder', () => ({ reportSharedBinder: vi.fn() }));

it('sends a report about the open link', async () => {
  const report = { details: '', reason: 'other' } as const;
  const { result } = renderFeatureHook(() => useReportBinder(testToken));
  act(() => result.current.mutate(report));

  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(reportSharedBinder).toHaveBeenCalledExactlyOnceWith(testToken, report);
});
