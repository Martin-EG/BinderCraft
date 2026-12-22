import { useSyncExternalStore } from 'react';

import type { ColorMode } from '../types/colorMode';
import { colorModeStore } from './colorModeStore';

interface ColorModeControls {
  readonly mode: ColorMode;
  readonly toggleMode: () => void;
}

const getServerSnapshot = (): ColorMode => 'light';

export const useColorMode = (): ColorModeControls => {
  const mode = useSyncExternalStore(
    colorModeStore.subscribe,
    colorModeStore.getSnapshot,
    getServerSnapshot,
  );
  const toggleMode = () => colorModeStore.set(mode === 'dark' ? 'light' : 'dark');

  return { mode, toggleMode };
};
