import type { PointMm, SizeMm } from '@bindercraft/geometry';

import type { EditedLayer } from '../types/layer';
import { getPlacedBounds } from './getPlacedBounds';
import { rotatePoint } from './rotatePoint';

type Corners = readonly [PointMm, PointMm, PointMm, PointMm];

// Clockwise from the top left corner of the layer before rotation.
export const getLayerCorners = (layer: EditedLayer, artboard: SizeMm): Corners => {
  const { height, width, x, y } = getPlacedBounds(layer, artboard);
  const center = { x: x + width / 2, y: y + height / 2 };
  const turn = (point: PointMm) => rotatePoint(point, center, layer.rotation);

  return [
    turn({ x, y }),
    turn({ x: x + width, y }),
    turn({ x: x + width, y: y + height }),
    turn({ x, y: y + height }),
  ];
};
