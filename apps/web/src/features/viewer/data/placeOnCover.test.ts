import { Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { placeOnCover } from './placeOnCover';

describe('placeOnCover', () => {
  it('matches the rotation direction of the scene', () => {
    const object = new Object3D();
    placeOnCover(object, 'board', 40, 1);
    object.updateMatrixWorld();
    const corner = object.localToWorld(new Vector3(-120, 7, 0));

    expect(corner.x).toBeCloseTo(120, 6);
    expect(corner.y).toBeCloseTo(7, 6);
    expect(corner.z).toBeCloseTo(40, 6);
  });
});
