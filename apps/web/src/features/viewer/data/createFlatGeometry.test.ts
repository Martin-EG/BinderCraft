import { describe, expect, it } from 'vitest';

import { createFlatGeometry } from './createFlatGeometry';

const rect = { x: 20, y: 5, width: 60, height: 90 };

describe('createFlatGeometry', () => {
  it('uses face coordinates measured from the top left', () => {
    const geometry = createFlatGeometry({ faceHeight: 200, offset: 1, rect });
    geometry.computeBoundingBox();

    expect(geometry.boundingBox?.min.toArray()).toEqual([20, 5, 1]);
    expect(geometry.boundingBox?.max.toArray()).toEqual([80, 95, 1]);
  });

  it('adds card thickness above the page', () => {
    const geometry = createFlatGeometry({
      faceHeight: 200,
      offset: 1,
      rect,
      thickness: 2,
    });
    geometry.computeBoundingBox();

    expect(geometry.boundingBox?.min.z).toBe(1);
    expect(geometry.boundingBox?.max.z).toBe(3);
  });

  it('crops artwork from the top left of its image', () => {
    const uv = { left: 0.25, top: 0.1, width: 0.5, height: 0.2 };
    const geometry = createFlatGeometry({ faceHeight: 200, offset: 1, rect, uv });
    const attribute = geometry.getAttribute('uv');
    const lastTop = attribute.count / 2 - 1;

    expect(attribute.getX(0)).toBeCloseTo(0.25, 6);
    expect(attribute.getY(0)).toBeCloseTo(0.9, 6);
    expect(attribute.getX(lastTop)).toBeCloseTo(0.75, 6);
    expect(attribute.getY(attribute.count - 1)).toBeCloseTo(0.7, 6);
  });
});
