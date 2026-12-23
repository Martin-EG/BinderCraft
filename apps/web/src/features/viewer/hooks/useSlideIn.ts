import { useFrame, useThree } from '@react-three/fiber';
import type { RefObject } from 'react';
import { useEffectEvent, useLayoutEffect, useRef } from 'react';
import type { Group } from 'three';

import type { RectMm } from '@bindercraft/geometry';

import { getSlideOffset } from '../data/getSlideOffset';
import { useLeafFace } from './useLeafFace';
import { useReducedMotion } from './useReducedMotion';

const DURATION_SECONDS = 0.6;
const LONGEST_FRAME_SECONDS = 0.05;

export const useSlideIn = (
  { height, x, y }: RectMm,
  isSettled: RefObject<boolean>,
  canSlide = true,
): RefObject<Group | null> => {
  const { getProgress, side } = useLeafFace();
  const isReduced = useReducedMotion();
  const invalidate = useThree((state) => state.invalidate);
  const group = useRef<Group>(null);
  const progress = useRef(1);

  const place = () => {
    const {
      x: across,
      y: up,
      z: out,
    } = getSlideOffset({
      direction: side === 'front' ? 1 : -1,
      pocketHeight: height,
      progress: progress.current,
      turn: getProgress(),
    });
    group.current?.position.set(across, up, out);
  };

  const start = useEffectEvent(() => {
    if (!isSettled.current || !canSlide || isReduced) return;
    progress.current = 0;
    place();
    invalidate();
  });

  useLayoutEffect(() => {
    start();
  }, [x, y]);

  useFrame((_, delta) => {
    if (progress.current === 1) return;
    const step = Math.min(delta, LONGEST_FRAME_SECONDS) / DURATION_SECONDS;
    progress.current = Math.min(1, progress.current + step);
    place();
    if (progress.current < 1) invalidate();
  });

  return group;
};
