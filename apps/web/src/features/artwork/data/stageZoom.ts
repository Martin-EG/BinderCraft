import type { StageStep, StageView } from '../types/stage';

const ZOOM_LEVELS = [100, 150, 200, 300, 400] as const;

export const MIN_STAGE_ZOOM = 100;
export const MAX_STAGE_ZOOM = 400;

export const WHOLE_PAGE: StageView = {
  center: { x: 0.5, y: 0.5 },
  zoom: MIN_STAGE_ZOOM,
};

export const getNextZoom = (zoom: number, step: StageStep): number =>
  step === 1
    ? (ZOOM_LEVELS.find((level) => level > zoom) ?? MAX_STAGE_ZOOM)
    : (ZOOM_LEVELS.findLast((level) => level < zoom) ?? MIN_STAGE_ZOOM);
