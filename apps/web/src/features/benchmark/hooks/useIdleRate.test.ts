import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { measureIdleRate } from '../data/measureIdleRate';
import { useIdleRate } from './useIdleRate';

vi.mock('../data/measureIdleRate', () => ({ measureIdleRate: vi.fn() }));

afterEach(() => vi.clearAllMocks());

describe('useIdleRate', () => {
  it('has no rate until it is measured', async () => {
    vi.mocked(measureIdleRate).mockImplementation(async ({ wait }) => {
      await wait(0);
      return 60;
    });
    const { result } = renderHook(useIdleRate);
    expect(result.current).toBeNull();

    await vi.waitFor(() => expect(result.current).toBe(60));
  });

  it('ignores a rate that arrives after the screen is left', async () => {
    let finish: (rate: number) => void = () => undefined;
    vi.mocked(measureIdleRate).mockReturnValue(
      new Promise((resolve) => (finish = resolve)),
    );
    const { result, unmount } = renderHook(useIdleRate);

    unmount();
    await act(async () => finish(30));

    expect(result.current).toBeNull();
  });
});
