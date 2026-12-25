import { useMediaQuery } from '@bindercraft/shared/design';

export const useReducedMotion = (): boolean =>
  useMediaQuery('(prefers-reduced-motion: reduce)');
