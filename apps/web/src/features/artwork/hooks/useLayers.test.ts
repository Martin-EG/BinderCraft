import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createTestImage } from '../testing/createTestImage';
import { useLayers } from './useLayers';

describe('useLayers', () => {
  it('adds, duplicates, orders and removes layers', () => {
    const { result } = renderHook(() => useLayers());
    expect(result.current).toMatchObject({ canMoveUp: false, selected: null });

    act(() => result.current.add(createTestImage()));
    act(() => result.current.duplicate());
    expect(result.current.layers.map(({ name }) => name)).toEqual([
      'art.png',
      'art.png copy',
    ]);
    expect(result.current).toMatchObject({ canMoveDown: true, canMoveUp: false });

    act(() => result.current.move(-1));
    expect(result.current).toMatchObject({ canMoveDown: false, canMoveUp: true });
    act(() => result.current.change(result.current.selected?.id ?? '', { rotation: 30 }));
    expect(result.current.selected?.rotation).toBe(30);

    act(() => result.current.remove());
    expect(result.current.selected?.name).toBe('art.png');
  });

  it('starts with the top layer of a saved design', () => {
    const initial = [createEditedLayer(), createEditedLayer({ id: 'top' })];
    const { result } = renderHook(() => useLayers(initial));
    expect(result.current.selected?.id).toBe('top');

    act(() => result.current.select('layer'));
    expect(result.current.selected?.id).toBe('layer');
    expect(result.current.isFull).toBe(false);
  });

  it('adds a background color below text', () => {
    const { result } = renderHook(() => useLayers());
    act(() => result.current.addText());
    act(() => result.current.duplicate());
    act(() => result.current.addFill());

    expect(result.current.layers).toMatchObject([
      { kind: 'fill' },
      { content: 'Your text', kind: 'text', name: '' },
      { content: 'Your text', kind: 'text', name: '' },
    ]);
    expect(result.current.selected?.kind).toBe('fill');
  });
});
