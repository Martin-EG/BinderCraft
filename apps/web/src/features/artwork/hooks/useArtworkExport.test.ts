import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/binder/testing/renderFeature';

import { downloadFile } from '../data/downloadFile';
import { artworkBinder } from '../testing/artworkFixture';
import { createPrintDesign } from '../testing/createPrintDesign';
import type { PrintDesign } from '../types/print';
import { useArtworkExport } from './useArtworkExport';

vi.mock('../data/downloadFile', () => ({ downloadFile: vi.fn() }));

const createInput = (design: PrintDesign) =>
  ({
    binder: artworkBinder,
    designs: [design],
    format: 'pdf',
    leafNumber: 1,
    paper: 'a4',
    side: 'front',
  }) as const;

beforeEach(() => vi.mocked(downloadFile).mockClear());

describe('useArtworkExport', () => {
  it('downloads the finished file', async () => {
    const { result } = renderFeatureHook(() => useArtworkExport());
    await result.current.mutateAsync(createInput(createPrintDesign()));

    expect(downloadFile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ name: 'bindercraft-leaf-1-front.pdf' }),
    );
  });

  it('downloads nothing when an image is unavailable', async () => {
    const { result } = renderFeatureHook(() => useArtworkExport());
    const openLayers = () => Promise.reject(new Error('Offline'));

    await expect(
      result.current.mutateAsync(createInput(createPrintDesign({ openLayers }))),
    ).rejects.toThrow('Offline');
    expect(downloadFile).not.toHaveBeenCalled();
  });
});
