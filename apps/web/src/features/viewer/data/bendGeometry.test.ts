import { describe, expect, it } from 'vitest';

import { bendGeometry } from './bendGeometry';
import { createFlatGeometry } from './createFlatGeometry';

const WIDTH = 160;
const create = () =>
  createFlatGeometry({
    faceHeight: 200,
    offset: 1,
    rect: { x: 20, y: 0, width: 60, height: 200 },
  });

describe('bendGeometry', () => {
  it('lays the front face to the right, facing the reader', () => {
    const geometry = create();
    bendGeometry(geometry, 'front', WIDTH, 0);

    expect(geometry.getAttribute('position').getX(0)).toBeCloseTo(20, 4);
    expect(geometry.getAttribute('position').getZ(0)).toBeCloseTo(1, 4);
    expect(geometry.getAttribute('normal').getZ(0)).toBeCloseTo(1, 4);
  });

  it('lays the back face to the left without mirroring it', () => {
    const geometry = create();
    bendGeometry(geometry, 'back', WIDTH, 1);
    const positions = geometry.getAttribute('position');

    expect(positions.getX(0)).toBeCloseTo(20 - WIDTH, 4);
    expect(positions.getX(1)).toBeGreaterThan(positions.getX(0));
    expect(positions.getZ(0)).toBeCloseTo(1, 4);
    expect(geometry.getAttribute('normal').getZ(0)).toBeCloseTo(1, 4);
  });

  it('hides the back face under an unturned leaf', () => {
    const geometry = create();
    bendGeometry(geometry, 'back', WIDTH, 0);

    expect(geometry.getAttribute('normal').getZ(0)).toBeCloseTo(-1, 4);
  });

  it('restores the original shape after a full turn and back', () => {
    const geometry = create();
    bendGeometry(geometry, 'front', WIDTH, 0);
    const original = [...geometry.getAttribute('position').array];
    bendGeometry(geometry, 'front', WIDTH, 0.6);
    bendGeometry(geometry, 'front', WIDTH, 0);

    expect([...geometry.getAttribute('position').array]).toEqual(original);
  });
});
