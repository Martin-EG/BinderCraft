import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createImageFile } from '@features/images/testing/createImageFile';

import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import type { SavedDesign } from '../types/design';
import { useStudio } from './useStudio';

const close = vi.fn();

const setup = (saved: SavedDesign | null = null) =>
  renderHook(() =>
    useStudio({ binder: artworkBinder, face: artworkFace, saved, taken: [] }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('createImageBitmap', async () => ({ close, height: 1, width: 1 }));
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});

describe('useStudio', () => {
  it('turns chosen files into layers and explains failures', async () => {
    const { result } = setup();
    await act(() => result.current.addImage(createImageFile()));
    await act(() => result.current.addImage(new File(['text'], 'notes.txt')));

    expect(result.current.stack.layers).toHaveLength(1);
    expect(result.current.imageError).toBe('type');
  });

  it('keeps a removed image until its steps are gone', async () => {
    const { result } = setup();
    await act(() => result.current.addImage(createImageFile()));
    act(() => result.current.stack.remove());
    expect(close).not.toHaveBeenCalled();

    act(() => result.current.history.undo());
    expect(result.current.stack.layers).toHaveLength(1);
    act(() => result.current.history.undo());
    act(() => result.current.stack.addText());
    expect(close).toHaveBeenCalledOnce();
  });

  it('restores saved settings', () => {
    const { result } = setup({ design: testDesign, layers: [] });

    expect(result.current.region).toEqual(testDesign.region);
    expect(result.current.gapMode).toBe(testDesign.gapMode);
  });

  it('toggles pockets and handles an empty region', () => {
    const { result } = setup();
    expect(result.current.plan?.windows).toHaveLength(2);
    act(() => result.current.togglePocket({ row: 1, column: 1 }));
    expect(result.current.plan?.windows).toHaveLength(3);

    act(() => [...result.current.region].forEach(result.current.togglePocket));
    expect(result.current.plan).toBeNull();
    act(() => result.current.history.undo());
    expect(result.current.plan?.windows).toHaveLength(1);
  });

  it('selects every empty pocket in one step', () => {
    const { result } = setup();
    act(() => result.current.selectEmptyPockets());
    expect(result.current.plan?.windows).toHaveLength(3);

    act(() => result.current.history.undo());
    expect(result.current.plan?.windows).toHaveLength(2);
  });

  it('changes the master when gaps are ignored', () => {
    const { result } = setup();
    expect(result.current.plan?.masterMm.width).toBe(133.5);

    act(() => result.current.setGapMode('continuous'));
    expect(result.current.plan?.masterMm.width).toBe(127);
  });
});
