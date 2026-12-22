import type { BufferGeometry } from 'three';
import { BoxGeometry, PlaneGeometry } from 'three';

import type { RectMm, RelativeRect } from '@bindercraft/geometry';

export interface FlatGeometryInput {
  readonly faceHeight: number;
  readonly offset: number;
  readonly rect: RectMm;
  readonly thickness?: number;
  readonly uv?: RelativeRect | null;
}

const SEGMENT_WIDTH_MM = 10;

const cropTexture = (geometry: BufferGeometry, crop: RelativeRect): void => {
  const uv = geometry.getAttribute('uv');
  for (let index = 0; index < uv.count; index += 1) {
    const top = crop.top + (1 - uv.getY(index)) * crop.height;
    uv.setXY(index, crop.left + uv.getX(index) * crop.width, 1 - top);
  }
};

export const createFlatGeometry = ({
  faceHeight,
  offset,
  rect: { height, width, x, y },
  thickness = 0,
  uv = null,
}: FlatGeometryInput): BufferGeometry => {
  const segments = Math.max(1, Math.ceil(width / SEGMENT_WIDTH_MM));
  const geometry =
    thickness > 0
      ? new BoxGeometry(width, height, thickness, segments)
      : new PlaneGeometry(width, height, segments);
  geometry.translate(
    x + width / 2,
    faceHeight / 2 - y - height / 2,
    offset + thickness / 2,
  );
  if (uv) cropTexture(geometry, uv);
  geometry.userData = {
    flatNormals: geometry.getAttribute('normal').clone(),
    flatPositions: geometry.getAttribute('position').clone(),
  };
  return geometry;
};
