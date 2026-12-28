import { describe, expect, it } from 'vitest';

import { createTestImage } from '@features/images/testing/createTestImage';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { testDesign } from '../testing/designFixture';
import { isDesignChanged } from './isDesignChanged';

const layer = createEditedLayer();
const top = createEditedLayer({ id: 'top' });
const layers = [layer, top];
const saved = { design: testDesign, layers };

describe('isDesignChanged', () => {
  it('ignores the order in which pockets were chosen', () => {
    const region = testDesign.region.toReversed();

    expect(isDesignChanged(saved, [{ ...layer }, top], { ...testDesign, region })).toBe(
      false,
    );
  });

  it.each([
    ['settings', [{ ...layer, rotation: 5 }, top]],
    ['images', [{ ...layer, image: createTestImage() }, top]],
    ['kinds', [createFillLayer({ id: 'layer' }), top]],
    ['order', [top, layer]],
    ['additions', [...layers, createEditedLayer({ id: 'new' })]],
    ['removals', [layer]],
  ])('detects changed layer %s', (_, changed) => {
    expect(isDesignChanged(saved, changed, testDesign)).toBe(true);
  });

  it('compares the pockets of a layer by value', () => {
    const pocket = { column: 0, row: 0 };
    const masked = { ...layer, pockets: [pocket] };
    const stored = { design: testDesign, layers: [masked] };
    const isChanged = (pockets: typeof masked.pockets) =>
      isDesignChanged(stored, [{ ...masked, pockets }], testDesign);

    expect(isChanged([{ ...pocket }])).toBe(false);
    expect(isChanged([{ column: 1, row: 0 }])).toBe(true);
    expect(isDesignChanged(stored, [layer], testDesign)).toBe(true);
  });

  it('detects a changed layout', () => {
    expect(isDesignChanged(saved, layers, { ...testDesign, gapMode: 'continuous' })).toBe(
      true,
    );
  });

  it('has nothing to save without a layer', () => {
    expect(isDesignChanged(null, [], testDesign)).toBe(false);
    expect(isDesignChanged(null, layers, testDesign)).toBe(true);
  });
});
