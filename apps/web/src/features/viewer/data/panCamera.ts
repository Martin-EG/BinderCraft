import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import type { ViewStep } from '../types/viewer';

const STEP_FRACTION = 0.2;

export const panCamera = (controls: OrbitControls, { x, y }: ViewStep): void => {
  const step = controls.getDistance() * STEP_FRACTION;
  [controls.target, controls.object.position].forEach((point) => {
    point.x += x * step;
    point.y += y * step;
  });
  controls.update();
};
