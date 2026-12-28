import { useLayoutEffect, useRef, useState } from 'react';

import { getNextZoom, WHOLE_PAGE } from '../data/stageZoom';
import type { StageStep, StageView } from '../types/stage';

const PAN_SHARE = 0.25;

export const useStageZoom = () => {
  const viewport = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<StageView>(WHOLE_PAGE);

  useLayoutEffect(() => {
    const { current } = viewport;
    if (!current) return;
    const { center } = view;
    current.scrollLeft = center.x * current.scrollWidth - current.clientWidth / 2;
    current.scrollTop = center.y * current.scrollHeight - current.clientHeight / 2;
  }, [view]);

  const readCenter = (): StageView['center'] => {
    const { current } = viewport;
    if (!current?.scrollWidth || !current.scrollHeight) return WHOLE_PAGE.center;
    return {
      x: (current.scrollLeft + current.clientWidth / 2) / current.scrollWidth,
      y: (current.scrollTop + current.clientHeight / 2) / current.scrollHeight,
    };
  };

  return {
    pan: (x: number, y: number) => {
      const { current } = viewport;
      if (!current) return;
      current.scrollLeft += x * current.clientWidth * PAN_SHARE;
      current.scrollTop += y * current.clientHeight * PAN_SHARE;
    },
    show: setView,
    step: (step: StageStep) =>
      setView({ center: readCenter(), zoom: getNextZoom(view.zoom, step) }),
    viewport,
    zoom: view.zoom,
  };
};
