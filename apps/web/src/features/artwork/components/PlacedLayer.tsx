import type { RectMm, SizeMm } from '@bindercraft/geometry';
import { toRelativeRect } from '@bindercraft/geometry';

import { getPlacedBounds } from '../data/getPlacedBounds';
import type { EditedLayer } from '../types/layer';
import { LayerImage, Paper } from './InsertPreview.styles';
import { LayerText } from './LayerText';
import { MaskedImage } from './MaskedImage';

interface PlacedLayerProps {
  readonly artboard: SizeMm;
  readonly insert: RectMm;
  readonly layer: EditedLayer;
}

export const PlacedLayer = ({ artboard, insert, layer }: PlacedLayerProps) => {
  if (layer.kind === 'text') {
    return <LayerText artboard={artboard} insert={insert} layer={layer} />;
  }
  if (layer.kind === 'fill') {
    return <Paper $color={layer.color} $opacity={layer.opacity} />;
  }
  if (layer.mask !== 'none') {
    return <MaskedImage artboard={artboard} insert={insert} layer={layer} />;
  }
  const bounds = getPlacedBounds(layer, artboard);
  const rect = { ...bounds, x: bounds.x - insert.x, y: bounds.y - insert.y };

  return (
    <LayerImage
      $opacity={layer.opacity}
      $rect={toRelativeRect(rect, insert)}
      $rotation={layer.rotation}
      alt=""
      src={layer.image.url}
    />
  );
};
