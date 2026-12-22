import { useEffect, useReducer } from 'react';

import { getTextFont } from '../data/textStyle';
import type { TextSettings } from '../types/layer';

// Text is measured while rendering, so it renders again when its font arrives.
export const useTextFont = (settings: TextSettings): void => {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const { content } = settings;
  const font = getTextFont(settings);

  useEffect(() => {
    let isActive = true;
    document.fonts.load(font, content).then(
      () => {
        if (isActive) refresh();
      },
      () => undefined,
    );
    return () => {
      isActive = false;
    };
  }, [content, font]);
};
