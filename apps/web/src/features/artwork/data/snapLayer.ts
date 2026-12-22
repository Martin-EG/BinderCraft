import type { SizeMm } from '@bindercraft/geometry';

import type { ActiveGuides, SnapLines } from '../types/guides';
import type { EditedLayer, LayerSettings } from '../types/layer';
import { clampPosition } from './clampPosition';
import { getLayerCorners } from './getLayerCorners';

interface Snap {
  readonly line: number | null;
  readonly shift: number;
}

const roundPercent = (value: number): number => Math.round(value * 1000) / 1000;

const findSnap = (
  positions: readonly number[],
  lines: readonly number[],
  tolerance: number,
): Snap => {
  const start = Math.min(...positions);
  const end = Math.max(...positions);
  let snap: Snap = { line: null, shift: tolerance };
  // The center comes first because it wins when an edge is equally close.
  for (const position of [(start + end) / 2, start, end]) {
    for (const line of lines) {
      const shift = line - position;
      const isCloser =
        snap.line === null
          ? Math.abs(shift) <= tolerance
          : Math.abs(shift) < Math.abs(snap.shift) - 1e-6;
      if (isCloser) snap = { line, shift };
    }
  }
  return snap.line === null ? { line: null, shift: 0 } : snap;
};

export const snapLayer = (
  layer: EditedLayer,
  artboard: SizeMm,
  lines: SnapLines,
  tolerance: number,
): { guides: ActiveGuides; position: Pick<LayerSettings, 'x' | 'y'> } => {
  const corners = getLayerCorners(layer, artboard);
  const x = findSnap(
    corners.map((corner) => corner.x),
    lines.x,
    tolerance,
  );
  const y = findSnap(
    corners.map((corner) => corner.y),
    lines.y,
    tolerance,
  );

  return {
    guides: { x: x.line, y: y.line },
    position: clampPosition(layer, artboard, {
      x: roundPercent(layer.x + (x.shift / artboard.width) * 100),
      y: roundPercent(layer.y + (y.shift / artboard.height) * 100),
    }),
  };
};
