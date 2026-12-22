import { describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { createEditedLayer } from '../testing/createEditedLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { createArtworkPlan } from './createArtworkPlan';
import { toEditedPrintDesign } from './toEditedPrintDesign';

const gapMode = 'compensated';
const createPlan = (row: number) =>
  createArtworkPlan({
    face: artworkFace,
    gapMode,
    geometry: testTemplate.geometry,
    region: [{ row, column: 0 }],
  });
const layer = createEditedLayer();
const hidden = createEditedLayer({ id: 'hidden', isVisible: false });

describe('toEditedPrintDesign', () => {
  it('prints visible layers and keeps them open for the editor', async () => {
    const close = vi.fn();
    Object.assign(layer.image.source, { close });
    const text = createTextLayer();
    const layers = [hidden, layer, text];
    const design = toEditedPrintDesign({ gapMode, layers, plan: createPlan(0) });
    const opened = await design?.openLayers();
    opened?.release();

    expect(design?.images).toMatchObject([{ height: 200, id: 'layer', width: 300 }]);
    expect(opened?.layers).toEqual([layer, text]);
    expect(close).not.toHaveBeenCalled();
  });

  it('has nothing to print without a visible layer or a free pocket', () => {
    const layers = [layer];

    expect(
      toEditedPrintDesign({ gapMode, layers: [hidden], plan: createPlan(0) }),
    ).toBeNull();
    expect(toEditedPrintDesign({ gapMode, layers, plan: null })).toBeNull();
    expect(toEditedPrintDesign({ gapMode, layers, plan: createPlan(1) })).toBeNull();
  });
});
