import type { RefObject } from 'react';
import { useMemo } from 'react';

import type { ProtectorSize, RectMm } from '@bindercraft/geometry';
import { centerRect } from '@bindercraft/geometry';

import { drawProtector } from '../data/drawProtector';
import { useCanvasTexture } from '../hooks/useCanvasTexture';
import { useLeafFace } from '../hooks/useLeafFace';
import { useSceneColors } from '../hooks/useSceneColors';
import { BentMesh } from './BentMesh';
import { SlideIn } from './SlideIn';

interface ProtectorMeshesProps {
  readonly isSettled: RefObject<boolean>;
  readonly pockets: readonly { readonly hasCard: boolean; readonly rect: RectMm }[];
  readonly size: ProtectorSize;
}

const EDGE_MATERIALS = [0, 1, 2, 3];
const BACK_MATERIAL = 5;

export const ProtectorMeshes = ({ isSettled, pockets, size }: ProtectorMeshesProps) => {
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

  return pockets.map(({ hasCard, rect }) => (
    <SlideIn
      canSlide={hasCard}
      isSettled={isSettled}
      key={`${rect.x}-${rect.y}`}
      pocket={rect}
    >
      <BentMesh
        name="protector"
        offset={depths.protector}
        rect={centerRect(size, rect)}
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
    </SlideIn>
  ));
};
