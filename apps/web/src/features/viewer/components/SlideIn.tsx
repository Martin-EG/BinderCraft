import type { ReactNode, RefObject } from 'react';

import type { RectMm } from '@bindercraft/geometry';

import { useSlideIn } from '../hooks/useSlideIn';

interface SlideInProps {
  readonly canSlide?: boolean;
  readonly children: ReactNode;
  readonly isSettled: RefObject<boolean>;
  readonly pocket: RectMm;
}

export const SlideIn = ({ canSlide, children, isSettled, pocket }: SlideInProps) => {
  const group = useSlideIn(pocket, isSettled, canSlide);

  return (
    <group name="slide" ref={group}>
      {children}
    </group>
  );
};
