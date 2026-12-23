import { useThree } from '@react-three/fiber';
import type { RefObject } from 'react';
import { useEffect } from 'react';
import type { PerspectiveCamera } from 'three';
import { MOUSE, Vector2 } from 'three';

import type { SizeMm } from '@bindercraft/geometry';

import { createOrbit } from '../data/createOrbit';
import { panCamera } from '../data/panCamera';
import { pickPage } from '../data/pickPage';
import { zoomCamera } from '../data/zoomCamera';
import type { SceneControls } from '../types/viewer';

export const useSceneControls = (
  controlsRef: RefObject<SceneControls | null>,
  { height, width }: SizeMm,
  onZoomChange: (isZoomed: boolean) => void,
): void => {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const element = useThree(({ gl }) => gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const scene = useThree((state) => state.scene);
  const aspect = useThree(({ size }) => size.width / size.height);

  useEffect(() => {
    const orbit = createOrbit(camera, element, aspect, { height, width });
    const isZoomed = () => orbit.mouseButtons.LEFT === MOUSE.PAN;
    const handleChange = () => {
      onZoomChange(isZoomed());
      invalidate();
    };
    orbit.addEventListener('change', handleChange);
    handleChange();
    controlsRef.current = {
      isZoomed,
      pan: (step) => panCamera(orbit, step),
      pickPage: (clientX, clientY) => {
        const bounds = element.getBoundingClientRect();
        const point = new Vector2(
          ((clientX - bounds.left) / bounds.width) * 2 - 1,
          1 - ((clientY - bounds.top) / bounds.height) * 2,
        );
        return pickPage(scene, camera, point);
      },
      resetView: () => orbit.reset(),
      setDragging: (isEnabled) => {
        orbit.enablePan = isEnabled;
        orbit.enableRotate = isEnabled;
      },
      setRotation: (isEnabled) => {
        orbit.enableRotate = isEnabled;
      },
      zoom: (factor) => zoomCamera(orbit, factor),
    };
    return () => {
      controlsRef.current = null;
      orbit.dispose();
    };
  }, [
    aspect,
    camera,
    controlsRef,
    element,
    height,
    invalidate,
    onZoomChange,
    scene,
    width,
  ]);
};
