import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { useMemo, useRef, useState } from 'react';
import type { Group } from 'three';

import type { PocketAddress } from '@bindercraft/domain';
import { getFaceSize, getSpineWidth, mmToWorldUnits } from '@bindercraft/geometry';
import { useSpread } from '@features/workspace/hooks/useSpread';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { advanceMotion } from '../data/advanceMotion';
import { getCoverSize } from '../data/coverSize';
import { getVisibleLeaves } from '../data/getVisibleLeaves';
import { useFaceTextures } from '../hooks/useFaceTextures';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { BinderMotion } from '../types/viewer';
import { BinderCover } from './BinderCover';
import { LeafStack } from './LeafStack';
import { LeafView } from './LeafView';

interface BinderSceneProps {
  readonly highlights: readonly PocketAddress[];
  readonly isOpen: boolean;
  readonly motion: RefObject<BinderMotion>;
}

const LONGEST_FRAME_SECONDS = 0.05;
const BEFORE_LEAVES = -1;

export const BinderScene = ({ highlights, isOpen, motion }: BinderSceneProps) => {
  const { binder, template } = useWorkspaceBinder();
  const { index: spreadIndex } = useSpread();
  const isReduced = useReducedMotion();
  const root = useRef<Group>(null);
  const [anchor, setAnchor] = useState(spreadIndex);
  const { coverColor, leaves } = binder;
  const { geometry } = template;
  const faceSize = useMemo(() => getFaceSize(geometry), [geometry]);
  const coverSize = getCoverSize(faceSize);
  const spineWidth = getSpineWidth(leaves.length, template.leaf.pitch);
  const textures = {
    back: useFaceTextures(geometry, 'back'),
    front: useFaceTextures(geometry, 'front'),
  };

  useFrame(({ invalidate }, delta) => {
    const seconds = Math.min(delta, LONGEST_FRAME_SECONDS);
    const target = { isOpen, isReduced, spreadIndex };
    if (advanceMotion(motion.current, target, seconds)) invalidate();
    setAnchor(Math.floor(motion.current.position));
    root.current?.position.setX(
      (-motion.current.closure * (spineWidth + coverSize.width)) / 2,
    );
  }, BEFORE_LEAVES);

  const visibleLeaves = getVisibleLeaves(anchor, leaves.length);
  const leftCount = visibleLeaves[0] ?? 0;
  const rightCount = leaves.length - leftCount - visibleLeaves.length;
  const leafElements = visibleLeaves.map((leafIndex) => {
    const leaf = leaves[leafIndex];
    return leaf ? (
      <LeafView
        faceSize={faceSize}
        highlights={highlights}
        key={leaf.id}
        leaf={leaf}
        leafCount={leaves.length}
        leafIndex={leafIndex}
        motion={motion}
        profile={template.leaf}
        textures={textures}
      />
    ) : null;
  });
  const stackProps = {
    faceSize,
    leafCount: leaves.length,
    leafPitch: template.leaf.pitch,
    motion,
  };

  return (
    <group scale={mmToWorldUnits(1)}>
      <group name="binder" ref={root}>
        <BinderCover
          color={coverColor}
          motion={motion}
          size={coverSize}
          spineWidth={spineWidth}
        />
        <LeafStack {...stackProps} count={leftCount} side="left" />
        <LeafStack {...stackProps} count={rightCount} side="right" />
        {leafElements}
      </group>
    </group>
  );
};
