import { Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Vector2 } from 'three';
import { describe, expect, it } from 'vitest';

import { getFaceGeometry } from '@bindercraft/domain';
import { testTemplate } from '@bindercraft/domain/testing';
import { getFaceSize, getPocketRect } from '@bindercraft/geometry';

import { bendGeometry } from './bendGeometry';
import { createFlatGeometry } from './createFlatGeometry';
import { pickPage } from './pickPage';

const faceSize = getFaceSize(testTemplate.geometry);

const setup = (side: 'front' | 'back') => {
  const geometry = createFlatGeometry({
    faceHeight: faceSize.height,
    offset: 0,
    rect: { x: 0, y: 0, ...faceSize },
  });
  bendGeometry(geometry, side, faceSize.width, side === 'front' ? 0 : 1, 0.5);
  const mesh = new Mesh(geometry, new MeshBasicMaterial());
  const faceGeometry = getFaceGeometry(testTemplate.geometry, side);
  mesh.userData.page = { faceId: side, geometry: faceGeometry, side };
  const scene = new Scene();
  scene.add(mesh, new Mesh());
  const camera = new PerspectiveCamera(60, 1, 1, 2000);
  camera.position.z = 600;
  camera.updateMatrixWorld();
  scene.updateMatrixWorld();

  const pick = (x: number, y: number) => {
    const left = side === 'front' ? 0 : -faceSize.width;
    const point = mesh.position.clone().set(left + x, faceSize.height / 2 - y, 0);
    point.project(camera);
    return pickPage(scene, camera, new Vector2(point.x, point.y));
  };
  return { faceGeometry, pick };
};

describe('pickPage', () => {
  it.each(['front', 'back'] as const)('finds every %s pocket', (side) => {
    const { faceGeometry, pick } = setup(side);

    for (const position of [
      { row: 0, column: 0 },
      { row: 0, column: 1 },
      { row: 1, column: 0 },
    ]) {
      const { height, width, x, y } = getPocketRect(faceGeometry, position);
      expect(pick(x + width / 2, y + height / 2)).toEqual({
        faceId: side,
        position,
        side,
      });
    }
  });

  it('distinguishes seams from the background', () => {
    const { pick } = setup('front');

    expect(pick(5, 5)).toEqual({ faceId: 'front', position: null, side: 'front' });
    expect(pick(-50, 5)).toBeNull();
  });
});
