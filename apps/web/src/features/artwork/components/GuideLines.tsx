import type { CropPlan, PocketGridGeometry } from '@bindercraft/geometry';
import { getFaceSize } from '@bindercraft/geometry';

import { toPagePoint } from '../data/toPagePoint';
import type { ActiveGuides } from '../types/guides';
import { Drawing, Guide } from './LayerOverlay.styles';

interface GuideLinesProps {
  readonly geometry: PocketGridGeometry;
  readonly guides: ActiveGuides;
  readonly plan: CropPlan;
}

export const GuideLines = ({ geometry, guides, plan }: GuideLinesProps) => {
  const page = getFaceSize(geometry);
  const { x, y } = toPagePoint({ x: guides.x ?? 0, y: guides.y ?? 0 }, geometry, plan);
  const vertical =
    guides.x === null ? null : <Guide x1={x} x2={x} y1={0} y2={page.height} />;
  const horizontal =
    guides.y === null ? null : <Guide x1={0} x2={page.width} y1={y} y2={y} />;

  return (
    <Drawing viewBox={`0 0 ${page.width} ${page.height}`}>
      {vertical}
      {horizontal}
    </Drawing>
  );
};
