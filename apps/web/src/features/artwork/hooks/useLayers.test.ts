import { act, renderHook } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { createTestImage } from '@features/images/testing/createTestImage';

import { layerReducer } from '../data/layerReducer';
import { createEditedLayer } from '../testing/createEditedLayer';
import type { EditedLayer } from '../types/layer';
import { useLayers } from './useLayers';

const setup = (layers: readonly EditedLayer[] = []) =>
  renderHook(() => {
    const [stack, dispatch] = useReducer(layerReducer, {
      layers,
      selectedId: layers.at(-1)?.id ?? null,
    });
    return useLayers(stack, dispatch);
  });

describe('useLayers', () => {
  it('adds, duplicates, orders and removes layers', () => {
    const { result } = setup();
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
    const { result } = setup(initial);
    expect(result.current.selected?.id).toBe('top');

    act(() => result.current.select('layer'));
    expect(result.current.selected?.id).toBe('layer');
    expect(result.current.isFull).toBe(false);
  });

  it('adds a background color below text', () => {
    const { result } = setup();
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

  it('groups slider changes and accepts a group from a gesture', () => {
    const dispatch = vi.fn();
    const stack = { layers: [createEditedLayer()], selectedId: 'layer' };
    const { result } = renderHook(() => useLayers(stack, dispatch));
    result.current.change('layer', { x: 1 });
    result.current.change('layer', { x: 2 });
    result.current.change('layer', { x: 3 }, 'drag');
    const groups = dispatch.mock.calls.map(([, group]) => group);

    expect(groups[0]).toBeTypeOf('string');
    expect(groups).toEqual([groups[0], groups[0], 'drag']);
  });
});
