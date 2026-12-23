import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { useRef } from 'react';
import type { Group } from 'three';

import type { SizeMm } from '@bindercraft/geometry';
import { getLeafBinding, getSpineWidth } from '@bindercraft/geometry';

import { placeOnCover } from '../data/placeOnCover';
import { useSceneColors } from '../hooks/useSceneColors';
import type { BinderMotion } from '../types/viewer';

interface LeafStackProps {
  readonly count: number;
  readonly faceSize: SizeMm;
  readonly leafCount: number;
  readonly leafPitch: number;
  readonly motion: RefObject<BinderMotion>;
  readonly side: 'left' | 'right';
}

export const LeafStack = ({
  count,
  faceSize,
  leafCount,
  leafPitch,
  motion,
  side,
}: LeafStackProps) => {
  const colors = useSceneColors();
  const cover = useRef<Group>(null);
  const stack = useRef<Group>(null);
  const progress = side === 'left' ? 1 : 0;
  const direction = side === 'left' ? -1 : 1;
  const height = count * leafPitch;

  useFrame(() => {
    if (!cover.current || !stack.current) return;
    const { closure } = motion.current;
    placeOnCover(
      cover.current,
      'board',
      getSpineWidth(leafCount, leafPitch),
      closure * progress,
    );
    const { x } = getLeafBinding({
      closure,
      leafCount,
      leafIndex: 0,
      leafPitch,
      progress,
    });
    stack.current.position.set(x + (direction * faceSize.width) / 2, 0, height / 2);
  });

  if (count <= 0) return null;
  return (
    <group ref={cover}>
      <group ref={stack}>
        <mesh name={`stack-${side}`}>
          <boxGeometry args={[faceSize.width, faceSize.height, height]} />
          <meshStandardMaterial color={colors.binder.page} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};
