import { useRef } from 'react';

import type { LayerChanges } from '../types/layer';

const PAUSE_MS = 1000;

// Moving a slider or typing makes many changes that belong to one undo step.
export const useEditGroup = () => {
  const latest = useRef({ count: 0, key: '', time: 0 });

  return (layerId: string, changes: LayerChanges): string | undefined => {
    if (Object.values(changes).some((value) => typeof value === 'boolean')) {
      return undefined;
    }
    const { count, key: previousKey, time: previousTime } = latest.current;
    const key = `${layerId}:${Object.keys(changes).join()}`;
    const time = Date.now();
    const isContinued = key === previousKey && time - previousTime < PAUSE_MS;
    latest.current = { count: isContinued ? count : count + 1, key, time };
    return `${key}:${latest.current.count}`;
  };
};
