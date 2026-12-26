import type { RefObject } from 'react';
import { useLayoutEffect } from 'react';

// The button that chose the target can be gone, and the focus would be lost with it.
export const useTargetFocus = (
  element: RefObject<HTMLElement | null>,
  isTarget: boolean,
) => {
  useLayoutEffect(() => {
    if (isTarget && document.activeElement === document.body)
      element.current?.focus({ preventScroll: true });
  }, [element, isTarget]);
};
