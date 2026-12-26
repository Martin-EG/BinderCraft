import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { useRef } from 'react';
import type { Group } from 'three';

import type { Binder } from '@bindercraft/domain';
import type { SizeMm } from '@bindercraft/geometry';

import { COVER_THICKNESS_MM } from '../data/coverSize';
import { placeOnCover } from '../data/placeOnCover';
import { useSceneColors } from '../hooks/useSceneColors';
import type { BinderMotion } from '../types/viewer';
import { BinderRings } from './BinderRings';
import { CoverFront } from './CoverFront';

interface BinderCoverProps {
  readonly binder: Binder;
  readonly motion: RefObject<BinderMotion>;
  readonly size: SizeMm;
  readonly spineWidth: number;
}

export const BinderCover = ({ binder, motion, size, spineWidth }: BinderCoverProps) => {
  const colors = useSceneColors();
  const front = useRef<Group>(null);
  const spine = useRef<Group>(null);
  const boardX = (spineWidth + size.width) / 2;
  const depth = -COVER_THICKNESS_MM / 2;

  useFrame(() => {
    const { closure } = motion.current;
    if (front.current) placeOnCover(front.current, 'board', spineWidth, closure);
    if (spine.current) placeOnCover(spine.current, 'spine', spineWidth, closure);
  });

  const renderBoard = (name: string, width: number, x: number) => (
    <mesh name={name} position={[x, 0, depth]}>
      <boxGeometry args={[width, size.height, COVER_THICKNESS_MM]} />
      <meshStandardMaterial color={colors.cover[binder.coverColor]} roughness={0.7} />
    </mesh>
  );

  return (
    <>
      {renderBoard('back-cover', size.width, boardX)}
      <group ref={spine}>
        {renderBoard('spine', spineWidth, 0)}
        <BinderRings height={size.height} spineWidth={spineWidth} />
      </group>
      <group ref={front}>
        {renderBoard('front-cover', size.width, -boardX)}
        <CoverFront binder={binder} size={size} x={-boardX} />
      </group>
    </>
  );
};
