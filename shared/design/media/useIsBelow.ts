import { breakpoints } from '../tokens';
import { useMediaQuery } from './useMediaQuery';

export const useIsBelow = (breakpoint: keyof typeof breakpoints): boolean =>
  useMediaQuery(`not all and (min-width: ${breakpoints[breakpoint]})`);
