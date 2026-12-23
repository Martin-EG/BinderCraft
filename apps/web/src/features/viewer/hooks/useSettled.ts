import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';

export const useSettled = (): RefObject<boolean> => {
  const isSettled = useRef(false);

  // Children run their effects first, so they still see false on the first render.
  useLayoutEffect(() => {
    isSettled.current = true;
    return () => {
      isSettled.current = false;
    };
  }, []);

  return isSettled;
};
