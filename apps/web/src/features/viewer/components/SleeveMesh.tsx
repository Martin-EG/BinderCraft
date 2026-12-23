import type { Texture } from 'three';
import { AdditiveBlending } from 'three';

import type { RectMm } from '@bindercraft/geometry';

import { useLeafFace } from '../hooks/useLeafFace';
import { BentMesh } from './BentMesh';

interface SleeveMeshProps {
  readonly rect: RectMm;
  readonly texture: Texture;
}

// A stronger glare would wash out the colors of the cards.
const GLARE = 0.16;

export const SleeveMesh = ({ rect, texture }: SleeveMeshProps) => {
  const { depths } = useLeafFace();

  return (
    <BentMesh name="sleeve" offset={depths.sleeve} rect={rect}>
      <meshStandardMaterial
        blending={AdditiveBlending}
        depthWrite={false}
        map={texture}
        opacity={GLARE}
        roughness={0.25}
        transparent
      />
    </BentMesh>
  );
};
