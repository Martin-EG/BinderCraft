import { useMemo } from 'react';

import type { ProtectorSize, RectMm } from '@bindercraft/geometry';
import { centerRect } from '@bindercraft/geometry';

import { drawProtector } from '../data/drawProtector';
import { useCanvasTexture } from '../hooks/useCanvasTexture';
import { useLeafFace } from '../hooks/useLeafFace';
import { useSceneColors } from '../hooks/useSceneColors';
import { BentMesh } from './BentMesh';

interface ProtectorMeshesProps {
  readonly pockets: readonly RectMm[];
  readonly size: ProtectorSize;
}

const EDGE_MATERIALS = [0, 1, 2, 3];
const BACK_MATERIAL = 5;

export const ProtectorMeshes = ({ pockets, size }: ProtectorMeshesProps) => {
  const { depths } = useLeafFace();
  const colors = useSceneColors();
  const texture = useCanvasTexture(
    useMemo(() => drawProtector(size, colors), [colors, size]),
  );
  const edgeElements = EDGE_MATERIALS.map((index) => (
    <meshStandardMaterial
      attach={`material-${index}`}
      color={colors.binder.gloss}
      depthWrite={false}
      key={index}
      opacity={0.45}
      transparent
    />
  ));

  return pockets.map((pocket) => (
    <BentMesh
      key={`${pocket.x}-${pocket.y}`}
      name="protector"
      offset={depths.protector}
      rect={centerRect(size, pocket)}
      thickness={size.thickness}
    >
      {edgeElements}
      <meshStandardMaterial
        attach="material-4"
        depthWrite={false}
        map={texture}
        roughness={0.25}
        transparent
      />
      <meshBasicMaterial attach={`material-${BACK_MATERIAL}`} visible={false} />
    </BentMesh>
  ));
};
