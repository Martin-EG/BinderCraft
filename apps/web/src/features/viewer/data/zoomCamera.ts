import { MathUtils } from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const zoomCamera = (controls: OrbitControls, factor: number): void => {
  const { maxDistance, minDistance, object, target } = controls;
  const offset = object.position.clone().sub(target);
  offset.setLength(MathUtils.clamp(offset.length() / factor, minDistance, maxDistance));
  object.position.copy(target).add(offset);
  controls.update();
};
