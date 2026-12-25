import { useEffect, useRef } from 'react';

import { useIsBelow } from '@bindercraft/shared/design';
import { useReducedMotion } from '@features/viewer/hooks/useReducedMotion';

export const useScrollToTarget = <Target extends HTMLElement>(isTarget: boolean) => {
  const element = useRef<Target>(null);
  const hasSheet = useIsBelow('desktop');
  const isReduced = useReducedMotion();

  useEffect(() => {
    if (!isTarget || !hasSheet) return;
    element.current?.scrollIntoView({
      behavior: isReduced ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  }, [hasSheet, isReduced, isTarget]);

  return element;
};
