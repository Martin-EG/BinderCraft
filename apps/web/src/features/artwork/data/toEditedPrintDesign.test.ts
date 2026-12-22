import { describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { createTestImage } from '../testing/createTestImage';
import { createArtworkPlan } from './createArtworkPlan';
import { toEditedPrintDesign } from './toEditedPrintDesign';

const createPlan = (row: number) =>
  createArtworkPlan({
    face: artworkFace,
    gapMode: 'compensated',
    geometry: testTemplate.geometry,
    region: [{ row, column: 0 }],
  });
const settings = {
  framing: { zoom: 1, focusX: 0.5, focusY: 0.5 },
  gapMode: 'compensated',
} as const;

describe('toEditedPrintDesign', () => {
  it('keeps the image open for the editor', async () => {
    const image = createTestImage();
    const close = vi.fn();
    Object.assign(image.source, { close });
    const design = toEditedPrintDesign({ ...settings, image, plan: createPlan(0) });
    const opened = await design?.openSource();
    opened?.release();

    expect(opened?.source).toBe(image.source);
    expect(close).not.toHaveBeenCalled();
  });

  it('has nothing to print without an image or a free pocket', () => {
    const image = createTestImage();

    expect(
      toEditedPrintDesign({ ...settings, image: null, plan: createPlan(0) }),
    ).toBeNull();
    expect(toEditedPrintDesign({ ...settings, image, plan: null })).toBeNull();
    expect(toEditedPrintDesign({ ...settings, image, plan: createPlan(1) })).toBeNull();
  });
});
