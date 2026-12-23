import { useEffect, useReducer } from 'react';

import { getTextFont } from '../data/textStyle';
import type { TextSettings } from '../types/layer';

// Text is measured while rendering, so it renders again when its font arrives.
export const useTextFont = (settings: TextSettings | null): void => {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const content = settings?.content;
  const font = settings && getTextFont(settings);

  useEffect(() => {
    if (font === null) return undefined;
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
