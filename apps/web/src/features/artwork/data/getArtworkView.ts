import type { CropPlan, PocketGridGeometry } from '@bindercraft/geometry';
import { getFaceSize, getPocketRect } from '@bindercraft/geometry';

import type { StageView } from '../types/stage';
import { MAX_STAGE_ZOOM, MIN_STAGE_ZOOM, WHOLE_PAGE } from './stageZoom';

const MARGIN = 1.08;

export const getArtworkView = (
  geometry: PocketGridGeometry,
  plan: CropPlan | null,
): StageView => {
  const pockets = (plan?.windows ?? []).map(({ position }) =>
    getPocketRect(geometry, position),
  );
  if (pockets.length === 0) return WHOLE_PAGE;

  const page = getFaceSize(geometry);
  const left = Math.min(...pockets.map(({ x }) => x));
  const top = Math.min(...pockets.map(({ y }) => y));
  const right = Math.max(...pockets.map(({ width, x }) => x + width));
  const bottom = Math.max(...pockets.map(({ height, y }) => y + height));
  const fit = Math.min(page.width / (right - left), page.height / (bottom - top));
  const zoom = Math.floor((fit / MARGIN) * 100);

  return {
    center: { x: (left + right) / 2 / page.width, y: (top + bottom) / 2 / page.height },
    zoom: Math.min(Math.max(zoom, MIN_STAGE_ZOOM), MAX_STAGE_ZOOM),
  };
};
