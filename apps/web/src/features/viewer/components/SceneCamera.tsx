import type { RefObject } from 'react';

import type { SizeMm } from '@bindercraft/geometry';

import { useContextLoss } from '../hooks/useContextLoss';
import { useSceneControls } from '../hooks/useSceneControls';
import type { SceneControls } from '../types/viewer';

interface SceneCameraProps {
  readonly content: SizeMm;
  readonly controls: RefObject<SceneControls | null>;
  readonly onFailure: () => void;
  readonly onZoomChange: (isZoomed: boolean) => void;
}

export const SceneCamera = ({
  content,
  controls,
  onFailure,
  onZoomChange,
}: SceneCameraProps) => {
  useSceneControls(controls, content, onZoomChange);
  useContextLoss(onFailure);

  return (
    <>
      <ambientLight intensity={1.9} />
      <directionalLight intensity={1.4} position={[-2, 3, 5]} />
    </>
  );
};
