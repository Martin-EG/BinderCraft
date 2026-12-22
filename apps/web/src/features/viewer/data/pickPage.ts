import type { Camera, Object3D, Vector2 } from 'three';
import { Raycaster } from 'three';

import { findPocketAt, getFaceSize } from '@bindercraft/geometry';

import type { PageHit, PageTarget } from '../types/viewer';

const getPageTarget = ({ userData }: Object3D): PageTarget | null =>
  (userData.page as PageTarget | undefined) ?? null;

export const pickPage = (
  scene: Object3D,
  camera: Camera,
  point: Vector2,
): PageHit | null => {
  const pages: Object3D[] = [];
  scene.traverse((object) => {
    if (getPageTarget(object)) pages.push(object);
  });
  const raycaster = new Raycaster();
  raycaster.setFromCamera(point, camera);
  const [hit] = raycaster.intersectObjects(pages, false);
  const target = hit ? getPageTarget(hit.object) : null;
  if (!hit?.uv || !target) return null;

  const { faceId, geometry, side } = target;
  const { height, width } = getFaceSize(geometry);
  const facePoint = { x: hit.uv.x * width, y: (1 - hit.uv.y) * height };
  return { faceId, position: findPocketAt(geometry, facePoint), side };
};
