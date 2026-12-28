import type { ReactNode } from 'react';

import type { CropPlan, PocketGridGeometry } from '@bindercraft/geometry';
import { getFaceSize } from '@bindercraft/geometry';

import { getArtworkView } from '../data/getArtworkView';
import { MIN_STAGE_ZOOM, WHOLE_PAGE } from '../data/stageZoom';
import { useStageZoom } from '../hooks/useStageZoom';
import { StageControls } from './StageControls';
import { Stage, StageContent, StageViewport } from './ZoomStage.styles';

interface ZoomStageProps {
  readonly children: ReactNode;
  readonly geometry: PocketGridGeometry;
  readonly plan: CropPlan | null;
}

export const ZoomStage = ({ children, geometry, plan }: ZoomStageProps) => {
  const { pan, show, step, viewport, zoom } = useStageZoom();
  const canFit = plan !== null && plan.windows.length > 0;

  return (
    <Stage>
      <StageControls
        canFit={canFit}
        onFit={() => show(getArtworkView(geometry, plan))}
        onPan={pan}
        onReset={() => show(WHOLE_PAGE)}
        onStep={step}
        zoom={zoom}
      />
      <StageViewport
        $isZoomed={zoom > MIN_STAGE_ZOOM}
        $page={getFaceSize(geometry)}
        ref={viewport}
      >
        <StageContent $zoom={zoom}>{children}</StageContent>
      </StageViewport>
    </Stage>
  );
};
