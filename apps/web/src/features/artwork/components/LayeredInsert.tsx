import type { CropWindow, SizeMm } from '@bindercraft/geometry';
import { toRelativeRect } from '@bindercraft/geometry';

import { getLayerBounds } from '../data/getLayerBounds';
import type { EditedLayer } from '../types/layer';
import { InsertFrame } from './InsertFrame';
import { LayerImage, Paper } from './InsertPreview.styles';

interface LayeredInsertProps {
  readonly aperture: SizeMm;
  readonly cropWindow: CropWindow;
  readonly layers: readonly EditedLayer[];
  readonly masterMm: SizeMm;
}

export const LayeredInsert = ({
  aperture,
  cropWindow: { originMm, trim },
  layers,
  masterMm,
}: LayeredInsertProps) => {
  const renderLayer = (layer: EditedLayer) => {
    const { id, image, opacity, rotation } = layer;
    const bounds = getLayerBounds(image.source, masterMm, layer);
    const rect = { ...bounds, x: bounds.x - originMm.x, y: bounds.y - originMm.y };
    return (
      <LayerImage
        $opacity={opacity}
        $rect={toRelativeRect(rect, trim)}
        $rotation={rotation}
        alt=""
        key={id}
        src={image.url}
      />
    );
  };
  const visible = layers.filter(({ isVisible }) => isVisible);

  return (
    <InsertFrame aperture={aperture} trim={trim}>
      <Paper />
      {visible.map(renderLayer)}
    </InsertFrame>
  );
};
