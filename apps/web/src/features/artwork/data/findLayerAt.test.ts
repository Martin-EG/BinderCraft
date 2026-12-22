import { describe, expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { findLayerAt } from './findLayerAt';

const artboard = { height: 200, width: 300 };
const base = createEditedLayer({ id: 'base' });
const small = createEditedLayer({ id: 'small', scale: 20 });
const center = { x: 150, y: 100 };

describe('findLayerAt', () => {
  it('prefers the top layer under the pointer', () => {
    expect(findLayerAt([base, small], center, artboard)?.id).toBe('small');
    expect(findLayerAt([base, small], { x: 10, y: 10 }, artboard)?.id).toBe('base');
    expect(findLayerAt([small], { x: 10, y: 10 }, artboard)).toBeNull();
  });

  it('reaches through locked layers and colors', () => {
    const locked = { ...small, isLocked: true };

    expect(findLayerAt([base, locked, createFillLayer()], center, artboard)?.id).toBe(
      'base',
    );
  });

  it('follows rotation', () => {
    const point = { x: 150, y: 127 };
    expect(findLayerAt([small], point, artboard)).toBeNull();
    expect(findLayerAt([{ ...small, rotation: 90 }], point, artboard)?.id).toBe('small');
  });
});
