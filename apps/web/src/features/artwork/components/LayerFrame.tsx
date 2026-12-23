import type { CropPlan, PocketGridGeometry } from '@bindercraft/geometry';
import { getFaceSize } from '@bindercraft/geometry';
import { Icon } from '@bindercraft/shared/ui';

import { getHandlePoints } from '../data/getHandlePoints';
import type { useLayers } from '../hooks/useLayers';
import { useLayerTransform } from '../hooks/useLayerTransform';
import { useTextFont } from '../hooks/useTextFont';
import type { EditedLayer } from '../types/layer';
import {
  CornerMark,
  Drawing,
  Handle,
  Outline,
  OutlineCasing,
  RotateMark,
} from './LayerOverlay.styles';

interface LayerFrameProps {
  readonly geometry: PocketGridGeometry;
  readonly layer: EditedLayer;
  readonly onChange: ReturnType<typeof useLayers>['change'];
  readonly plan: CropPlan;
}

const cornerIndexes = [0, 1, 2, 3] as const;
const cursors = ['nwse-resize', 'nesw-resize'] as const;

export const LayerFrame = ({ geometry, layer, onChange, plan }: LayerFrameProps) => {
  useTextFont(layer.kind === 'text' ? layer : null);
  const getHandlers = useLayerTransform({ geometry, layer, onChange, plan });
  const page = getFaceSize(geometry);
  const { corners, outline, rotate } = getHandlePoints(layer, geometry, plan);
  const points = outline.map(({ x, y }) => `${x},${y}`).join(' ');

  return (
    <>
      <Drawing viewBox={`0 0 ${page.width} ${page.height}`}>
        <OutlineCasing points={points} />
        <Outline points={points} />
      </Drawing>
      {cornerIndexes.map((index) => (
        <Handle
          {...getHandlers(index)}
          $cursor={cursors[index % 2] ?? 'move'}
          $page={page}
          $point={corners[index]}
          data-handle={index}
          key={index}
        >
          <CornerMark />
        </Handle>
      ))}
      <Handle
        {...getHandlers('rotate')}
        $cursor="grab"
        $page={page}
        $point={rotate}
        data-handle="rotate"
      >
        <RotateMark>
          <Icon name="rotate" />
        </RotateMark>
      </Handle>
    </>
  );
};
