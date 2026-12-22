import type { RootState } from '@react-three/fiber';
import { PerspectiveCamera, Scene } from 'three';

export const createFiberState = () => {
  const domElement = document.createElement('canvas');
  const camera = new PerspectiveCamera(35, 1);
  const size = { width: 400, height: 400, left: 0, top: 0 };
  const state = {
    camera,
    gl: { domElement },
    invalidate: () => undefined,
    scene: new Scene(),
    size,
  } as unknown as RootState;
  return { camera, domElement, state };
};
