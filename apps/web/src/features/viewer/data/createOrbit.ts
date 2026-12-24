import type { PerspectiveCamera } from 'three';
import { MathUtils, MOUSE, TOUCH, Vector3 } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import type { SceneContent } from '../types/viewer';
import { getViewFrame } from './getViewFrame';

const VIEW_DIRECTION = new Vector3(0, -0.42, 0.9).normalize();
const VIEW_TILT = Math.asin(-VIEW_DIRECTION.y);

const ZOOMED_FRACTION = 0.95;

const keepScrolling = (event: WheelEvent): void => {
  if (!event.ctrlKey) event.stopImmediatePropagation();
};

// Orbit limits keep the camera in front of the pages.
export const createOrbit = (
  camera: PerspectiveCamera,
  element: HTMLElement,
  aspect: number,
  content: SceneContent,
): OrbitControls => {
  const { distance, lift } = getViewFrame({
    ...content,
    aspect,
    fieldOfView: camera.fov,
    tilt: VIEW_TILT,
  });
  const center = new Vector3(0, lift, 0);
  camera.position.copy(VIEW_DIRECTION).multiplyScalar(distance).add(center);

  element.addEventListener('wheel', keepScrolling, { capture: true });
  const controls = new OrbitControls(camera, element);
  controls.target.copy(center);
  controls.minDistance = distance * 0.35;
  controls.maxDistance = distance * 1.4;
  controls.minAzimuthAngle = -Math.PI * 0.3;
  controls.maxAzimuthAngle = Math.PI * 0.3;
  controls.minPolarAngle = Math.PI * 0.35;
  controls.maxPolarAngle = Math.PI * 0.8;
  controls.addEventListener('change', () => {
    const { target } = controls;
    const allowed = new Vector3(
      MathUtils.clamp(target.x, -content.width / 2, content.width / 2),
      MathUtils.clamp(target.y, -content.height / 2, content.height / 2),
      0,
    );
    camera.position.add(allowed.clone().sub(target));
    target.copy(allowed);
    const isZoomed = controls.getDistance() < distance * ZOOMED_FRACTION;
    controls.mouseButtons.LEFT = isZoomed ? MOUSE.PAN : MOUSE.ROTATE;
    controls.touches.ONE = isZoomed ? TOUCH.PAN : TOUCH.ROTATE;
  });
  controls.update();
  controls.saveState();
  return controls;
};
