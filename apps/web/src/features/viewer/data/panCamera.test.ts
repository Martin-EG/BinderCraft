import { PerspectiveCamera } from 'three';
import { expect, it } from 'vitest';

import { createOrbit } from './createOrbit';
import { panCamera } from './panCamera';

it('moves the view without changing its angle and stops at the edge', () => {
  const camera = new PerspectiveCamera(35, 1);
  const element = document.createElement('div');
  const controls = createOrbit(camera, element, 1, { depth: 0, height: 2, width: 4 });
  const offset = camera.position.clone().sub(controls.target);
  panCamera(controls, { x: -1, y: 0 });
  expect(controls.target.x).toBeLessThan(-0.5);
  expect(controls.target.y).toBeCloseTo(0, 6);

  Array.from({ length: 9 }, () => panCamera(controls, { x: -1, y: 1 }));
  expect(controls.target.toArray()).toEqual([-2, 1, 0]);
  expect(camera.position.clone().sub(controls.target).distanceTo(offset)).toBeCloseTo(
    0,
    6,
  );
});
