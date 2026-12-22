import type { SemanticColors } from '@bindercraft/shared/design';
import { darkColors, lightColors, useColorMode } from '@bindercraft/shared/design';

export const useSceneColors = (): SemanticColors =>
  useColorMode().mode === 'dark' ? darkColors : lightColors;
