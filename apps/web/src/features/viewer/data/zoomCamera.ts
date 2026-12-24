import { MathUtils, Vector3 } from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const CENTER = new Vector3();
const ROUNDING = 1e-6;

export const zoomCamera = (controls: OrbitControls, factor: number): void => {
  const { maxDistance, minDistance, object, position0, target, target0 } = controls;
  const offset = object.position.clone().sub(target);
  offset.setLength(MathUtils.clamp(offset.length() / factor, minDistance, maxDistance));

  // The initial view aims above the center to make room for a turning page.
  const isFar = offset.length() > position0.distanceTo(target0) - ROUNDING;
  if (isFar) target.copy(target0);
  else if (target.equals(target0)) target.copy(CENTER);

  object.position.copy(target).add(offset);
  controls.update();
};
