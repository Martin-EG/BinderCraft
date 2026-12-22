import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/binder/testing/renderFeature';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { downloadFile } from '../data/downloadFile';
import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { createSplitCanvas } from '../testing/createSplitCanvas';
import { useArtworkExport } from './useArtworkExport';

vi.mock('../data/downloadFile', () => ({ downloadFile: vi.fn() }));

const plan = createArtworkPlan({
  face: artworkFace,
  gapMode: 'continuous',
  geometry: testTemplate.geometry,
  region: [{ row: 0, column: 0 }],
});

const createInput = (width: number) => {
  if (!plan) throw new Error('Expected a plan');
  return {
    binder: artworkBinder,
    format: 'pdf',
    framing: { zoom: 1, focusX: 0.5, focusY: 0.5 },
    leafNumber: 1,
    plan,
    settings: { gapMode: 'continuous', paper: 'a4' },
    side: 'front',
    source: createSplitCanvas(width, 10, ['red']),
  } as const;
};

beforeEach(() => vi.mocked(downloadFile).mockClear());

describe('useArtworkExport', () => {
  it('downloads the finished file', async () => {
    const { result } = renderFeatureHook(() => useArtworkExport());
    await result.current.mutateAsync(createInput(10));

    expect(downloadFile).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ name: 'bindercraft-leaf-1-front.pdf' }),
    );
  });

  it('downloads nothing when rendering fails', async () => {
    const { result } = renderFeatureHook(() => useArtworkExport());

    await expect(result.current.mutateAsync(createInput(0))).rejects.toThrow();
    expect(downloadFile).not.toHaveBeenCalled();
  });
});
