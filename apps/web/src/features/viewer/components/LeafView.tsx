import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';

import type { BinderLeaf, PocketAddress } from '@bindercraft/domain';
import type { LeafProfile, SizeMm } from '@bindercraft/geometry';
import {
  getLeafBinding,
  getLeafDepths,
  getLeafProgress,
  getSpineWidth,
} from '@bindercraft/geometry';

import { placeOnCover } from '../data/placeOnCover';
import { LeafFaceContext } from '../hooks/useLeafFace';
import type { BinderMotion, FaceTextures } from '../types/viewer';
import { LeafFaceView } from './LeafFaceView';

interface LeafViewProps {
  readonly faceSize: SizeMm;
  readonly highlights: readonly PocketAddress[];
  readonly leaf: BinderLeaf;
  readonly leafCount: number;
  readonly leafIndex: number;
  readonly motion: RefObject<BinderMotion>;
  readonly profile: LeafProfile;
  readonly textures: { readonly back: FaceTextures; readonly front: FaceTextures };
}

export const LeafView = ({
  faceSize,
  highlights,
  leaf,
  leafCount,
  leafIndex,
  motion,
  profile,
  textures,
}: LeafViewProps) => {
  const cover = useRef<Group>(null);
  const binding = useRef<Group>(null);
  const surfaces = useMemo(() => {
    const getProgress = () => getLeafProgress(motion.current.position, leafIndex);
    const shared = {
      depths: getLeafDepths(profile),
      faceSize,
      getProgress,
      maxBend: profile.maxBend,
    };
    return {
      back: { ...shared, side: 'back' },
      front: { ...shared, side: 'front' },
    } as const;
  }, [faceSize, leafIndex, motion, profile]);

  useFrame(() => {
    if (!cover.current || !binding.current) return;
    const { closure } = motion.current;
    const progress = surfaces.front.getProgress();
    const isTurned = progress > 0.5;
    placeOnCover(
      cover.current,
      'board',
      getSpineWidth(leafCount, profile.pitch),
      isTurned ? closure : 0,
    );
    const { x, z } = getLeafBinding({
      closure,
      leafCount,
      leafIndex,
      leafPitch: profile.pitch,
      progress,
    });
    binding.current.position.set(x, 0, z);
  });

  return (
    <group ref={cover}>
      <group name="leaf" ref={binding}>
        <LeafFaceContext value={surfaces.front}>
          <LeafFaceView
            face={leaf.front}
            highlights={highlights}
            textures={textures.front}
          />
        </LeafFaceContext>
        <LeafFaceContext value={surfaces.back}>
          <LeafFaceView
            face={leaf.back}
            highlights={highlights}
            textures={textures.back}
          />
        </LeafFaceContext>
      </group>
    </group>
  );
};
