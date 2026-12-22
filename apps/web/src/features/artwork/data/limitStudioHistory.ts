import type { History } from '@bindercraft/shared/history';

import type { StudioState } from '../types/studio';
import { countPixels } from './countPixels';
import { MAX_TOTAL_PIXELS } from './layerLimits';
import { listImageLayers } from './listImageLayers';

const countStatePixels = (states: readonly StudioState[]): number =>
  countPixels(
    states.flatMap(({ layers }) => listImageLayers(layers).map(({ image }) => image)),
  );

// Earlier steps keep deleted images decoded, so they share the memory limit.
export const limitStudioHistory = (
  history: History<StudioState>,
): History<StudioState> => {
  const { past, present } = history;
  const start = past.findIndex(
    (_, index) => countStatePixels([...past.slice(index), present]) <= MAX_TOTAL_PIXELS,
  );
  if (start === 0 || past.length === 0) return history;
  return { ...history, past: start === -1 ? [] : past.slice(start) };
};
