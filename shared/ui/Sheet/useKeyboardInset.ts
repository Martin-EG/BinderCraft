import { useSyncExternalStore } from 'react';

import { getKeyboardInset } from './getKeyboardInset';

const subscribe = (onChange: () => void) => {
  const { visualViewport } = window;
  visualViewport?.addEventListener('resize', onChange);
  visualViewport?.addEventListener('scroll', onChange);
  return () => {
    visualViewport?.removeEventListener('resize', onChange);
    visualViewport?.removeEventListener('scroll', onChange);
  };
};

// Phones draw the keyboard over fixed elements instead of moving them.
export const useKeyboardInset = (): number =>
  useSyncExternalStore(
    subscribe,
    () => getKeyboardInset(window.innerHeight, window.visualViewport),
    () => 0,
  );
