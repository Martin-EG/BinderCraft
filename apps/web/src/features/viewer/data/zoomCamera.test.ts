import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { createOrbit } from './createOrbit';
import { zoomCamera } from './zoomCamera';

describe('zoomCamera', () => {
  it('moves closer and farther within limits', () => {
    const camera = new PerspectiveCamera(35, 1);
    const element = document.createElement('div');
    const controls = createOrbit(camera, element, 1, { depth: 0, height: 2, width: 4 });
    const start = controls.getDistance();

    zoomCamera(controls, 1.25);
    expect(controls.getDistance()).toBeCloseTo(start / 1.25, 6);

    zoomCamera(controls, 1000);
    expect(controls.getDistance()).toBeCloseTo(controls.minDistance, 6);

    zoomCamera(controls, 0.0001);
    expect(controls.getDistance()).toBeCloseTo(controls.maxDistance, 6);
  });

  it('centers the binder when it moves closer and makes room again when it leaves', () => {
    const camera = new PerspectiveCamera(35, 2);
    const element = document.createElement('div');
    const content = { depth: 2, height: 2, width: 4 };
    const controls = createOrbit(camera, element, 2, content);
    const initial = controls.target.y;
    expect(initial).toBeGreaterThan(0);

    zoomCamera(controls, 2);
    expect(controls.target.y).toBeCloseTo(0, 6);
    zoomCamera(controls, 0.5);
    expect(controls.target.y).toBeCloseTo(initial, 6);
  });

  it('keeps the place where the view was moved', () => {
    const camera = new PerspectiveCamera(35, 2);
    const element = document.createElement('div');
    const content = { depth: 2, height: 2, width: 4 };
    const controls = createOrbit(camera, element, 2, content);
    zoomCamera(controls, 2);
    controls.target.x += 0.5;
    zoomCamera(controls, 1.2);

    expect(controls.target.x).toBeCloseTo(0.5, 6);
  });
});
