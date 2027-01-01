import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createCardPictures } from '../data/createCardPictures';
import { useBenchmarkSetup } from './useBenchmarkSetup';

vi.mock('../data/createCardPictures', () => ({ createCardPictures: vi.fn() }));

afterEach(() => vi.clearAllMocks());

describe('useBenchmarkSetup', () => {
  it('builds the binder with its pictures and releases them', async () => {
    URL.revokeObjectURL = vi.fn();
    vi.mocked(createCardPictures).mockImplementation(async (cards, onProgress) => {
      onProgress(cards.length);
      return { 'benchmark-card-1': 'blob:1' };
    });
    const { result, unmount } = renderHook(() => useBenchmarkSetup(1));
    expect(result.current.setup).toEqual({ status: 'idle' });

    await act(() => result.current.prepare());

    expect(result.current.setup).toMatchObject({
      status: 'ready',
      fixture: { pictures: { 'benchmark-card-1': 'blob:1' } },
    });
    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:1');
  });

  it('reports pictures that could not be made', async () => {
    vi.mocked(createCardPictures).mockRejectedValue(new Error('No canvas'));
    const { result } = renderHook(() => useBenchmarkSetup(1));

    await act(() => result.current.prepare());

    expect(result.current.setup).toEqual({ status: 'failed' });
  });
});
