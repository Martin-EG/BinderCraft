import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { useMemo, useRef } from 'react';
import type { Group, Texture } from 'three';

import type { BinderLeaf, PocketAddress } from '@bindercraft/domain';
import type { SizeMm } from '@bindercraft/geometry';
import { getLeafBinding, getLeafProgress, getSpineWidth } from '@bindercraft/geometry';

import { placeOnCover } from '../data/placeOnCover';
import { LeafFaceContext } from '../hooks/useLeafFace';
import type { BinderMotion } from '../types/viewer';
import { LeafFaceView } from './LeafFaceView';

interface LeafViewProps {
  readonly faceSize: SizeMm;
  readonly highlights: readonly PocketAddress[];
  readonly leaf: BinderLeaf;
  readonly leafCount: number;
  readonly leafIndex: number;
  readonly motion: RefObject<BinderMotion>;
  readonly textures: { readonly back: Texture; readonly front: Texture };
}

export const LeafView = ({
  faceSize,
  highlights,
  leaf,
  leafCount,
  leafIndex,
  motion,
  textures,
}: LeafViewProps) => {
  const cover = useRef<Group>(null);
  const binding = useRef<Group>(null);
  const surfaces = useMemo(() => {
    const getProgress = () => getLeafProgress(motion.current.position, leafIndex);
    return {
      back: { faceSize, getProgress, side: 'back' },
      front: { faceSize, getProgress, side: 'front' },
    } as const;
  }, [faceSize, leafIndex, motion]);

  useFrame(() => {
    if (!cover.current || !binding.current) return;
    const { closure } = motion.current;
    const progress = surfaces.front.getProgress();
    const isTurned = progress > 0.5;
    placeOnCover(
      cover.current,
      'board',
      getSpineWidth(leafCount),
      isTurned ? closure : 0,
    );
    const { x, z } = getLeafBinding({ closure, leafCount, leafIndex, progress });
    binding.current.position.set(x, 0, z);
  });

  return (
    <group ref={cover}>
      <group name="leaf" ref={binding}>
        <LeafFaceContext value={surfaces.front}>
          <LeafFaceView
            face={leaf.front}
            highlights={highlights}
            pageTexture={textures.front}
          />
        </LeafFaceContext>
        <LeafFaceContext value={surfaces.back}>
          <LeafFaceView
            face={leaf.back}
            highlights={highlights}
            pageTexture={textures.back}
          />
        </LeafFaceContext>
      </group>
    </group>
  );
};
