import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { createOrbit } from './createOrbit';
import { zoomCamera } from './zoomCamera';

describe('zoomCamera', () => {
  it('moves closer and farther within limits', () => {
    const camera = new PerspectiveCamera(35, 1);
    const element = document.createElement('div');
    const controls = createOrbit(camera, element, 1, { width: 4, height: 2 });
    const start = controls.getDistance();

    zoomCamera(controls, 1.25);
    expect(controls.getDistance()).toBeCloseTo(start / 1.25, 6);

    zoomCamera(controls, 1000);
    expect(controls.getDistance()).toBeCloseTo(controls.minDistance, 6);

    zoomCamera(controls, 0.0001);
    expect(controls.getDistance()).toBeCloseTo(controls.maxDistance, 6);
  });
});
