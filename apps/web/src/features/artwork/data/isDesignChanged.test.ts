import { describe, expect, it } from 'vitest';

import { createImageFile } from '../testing/createImageFile';
import { testDesign } from '../testing/designFixture';
import { isDesignChanged } from './isDesignChanged';

const original = createImageFile();
const saved = { design: testDesign, original };
const image = { file: original, source: {} as ImageBitmap, url: 'blob:art' };

describe('isDesignChanged', () => {
  it('ignores the order in which pockets were chosen', () => {
    const region = testDesign.region.toReversed();

    expect(isDesignChanged(saved, image, { ...testDesign, region })).toBe(false);
  });

  it('detects changed settings and images', () => {
    const framing = { ...testDesign.framing, zoom: 200 };

    expect(isDesignChanged(saved, image, { ...testDesign, framing })).toBe(true);
    expect(
      isDesignChanged(saved, { ...image, file: createImageFile() }, testDesign),
    ).toBe(true);
  });

  it('has nothing to save without an image', () => {
    expect(isDesignChanged(null, null, testDesign)).toBe(false);
    expect(isDesignChanged(null, image, testDesign)).toBe(true);
  });
});
