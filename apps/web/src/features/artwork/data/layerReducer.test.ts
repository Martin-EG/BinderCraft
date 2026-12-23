import { describe, expect, it } from 'vitest';

import { createTestImage } from '@features/images/testing/createTestImage';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import type { LayerStack } from '../types/layer';
import { layerReducer } from './layerReducer';

const layers = ['bottom', 'middle', 'top'].map((id) => createEditedLayer({ id }));
const createStack = (selectedId: string | null): LayerStack => ({ layers, selectedId });
const listIds = (stack: LayerStack) => stack.layers.map(({ id }) => id);
const empty: LayerStack = { layers: [], selectedId: null };

describe('layerReducer', () => {
  it('covers the area with the first image and adds others smaller on top', () => {
    const image = createTestImage();
    const one = layerReducer(empty, { type: 'add', id: 'one', image });
    const two = layerReducer(one, { type: 'add', id: 'two', image });

    expect(two.layers).toMatchObject([
      { id: 'one', name: 'art.png', scale: 100 },
      { id: 'two', scale: 50 },
    ]);
    expect(two.selectedId).toBe('two');
  });

  it('adds an image in a given place', () => {
    const placement = { scale: 120, x: 76, y: 50 };
    const { layers } = layerReducer(empty, {
      type: 'add',
      id: 'one',
      image: createTestImage(),
      placement,
    });

    expect(layers).toMatchObject([placement]);
  });

  it('starts colors at the bottom and text on top', () => {
    const image = createTestImage();
    const color = layerReducer(createStack('top'), {
      type: 'insert',
      layer: createFillLayer(),
    });
    const text = layerReducer(color, { type: 'insert', layer: createTextLayer() });

    expect(listIds(text)).toEqual(['fill', 'bottom', 'middle', 'top', 'text']);
    expect([color.selectedId, text.selectedId]).toEqual(['fill', 'text']);
    const onColor = layerReducer(
      { layers: [createFillLayer()], selectedId: null },
      { type: 'add', id: 'image', image },
    );
    expect(onColor.layers[1]).toMatchObject({ id: 'image', scale: 100 });
  });

  it('changes one layer and keeps the selection', () => {
    const stack = layerReducer(createStack('bottom'), {
      type: 'change',
      changes: { opacity: 40 },
      id: 'middle',
    });

    expect(stack.selectedId).toBe('bottom');
    expect(stack.layers.map(({ opacity }) => opacity)).toEqual([100, 40, 100]);
    expect(layerReducer(stack, { type: 'select', id: 'top' }).selectedId).toBe('top');
  });

  it.each([
    ['bottom', 1, ['middle', 'bottom', 'top']],
    ['middle', -1, ['middle', 'bottom', 'top']],
    ['bottom', -1, ['bottom', 'middle', 'top']],
    ['top', 1, ['bottom', 'middle', 'top']],
  ] as const)('moves %s by %i', (id, step, order) => {
    expect(listIds(layerReducer(createStack(id), { type: 'move', step }))).toEqual(order);
  });

  it('places a duplicate directly above its source', () => {
    const stack = layerReducer(createStack('middle'), {
      type: 'duplicate',
      id: 'copy',
      name: 'Copy',
    });

    expect(listIds(stack)).toEqual(['bottom', 'middle', 'copy', 'top']);
    expect(stack.layers[2]).toMatchObject({ image: layers[1]?.image, name: 'Copy' });
    expect(stack.selectedId).toBe('copy');
  });

  it.each([
    ['middle', 'top'],
    ['top', 'middle'],
  ])('selects a neighbor after removing %s', (id, next) => {
    const stack = layerReducer(createStack(id), { type: 'remove' });

    expect(listIds(stack)).not.toContain(id);
    expect(stack.selectedId).toBe(next);
  });

  it('ends without a selection after removing the last layer', () => {
    const [layer] = layers;
    if (!layer) throw new Error('Expected a layer');
    const stack = { layers: [layer], selectedId: layer.id };

    expect(layerReducer(stack, { type: 'remove' })).toEqual(empty);
    expect(layerReducer(empty, { type: 'remove' })).toBe(empty);
  });

  it('never exceeds the layer limit', () => {
    const full = {
      layers: Array.from({ length: 8 }, (_, index) =>
        createEditedLayer({ id: `${index}` }),
      ),
      selectedId: '0',
    };

    expect(layerReducer(full, { type: 'add', id: 'new', image: createTestImage() })).toBe(
      full,
    );
    expect(layerReducer(full, { type: 'insert', layer: createTextLayer() })).toBe(full);
    expect(layerReducer(full, { type: 'duplicate', id: 'new', name: 'New' })).toBe(full);
  });
});
