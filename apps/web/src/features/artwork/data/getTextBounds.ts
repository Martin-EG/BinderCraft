import type { RectMm, SizeMm } from '@bindercraft/geometry';

import type { TextLayer } from '../types/layer';
import { layoutText } from './layoutText';
import { TEXT_UNITS } from './textStyle';

// At 100% a letter is this share of the shorter artboard side.
const FONT_SHARE = 0.2;

export const getTextBounds = (layer: TextLayer, artboard: SizeMm): RectMm => {
  const layout = layoutText(layer);
  const fontSize =
    Math.min(artboard.height, artboard.width) * FONT_SHARE * (layer.scale / 100);
  const height = (layout.height / TEXT_UNITS) * fontSize;
  const width = (layout.width / TEXT_UNITS) * fontSize;

  return {
    height,
    width,
    x: (artboard.width * layer.x) / 100 - width / 2,
    y: (artboard.height * layer.y) / 100 - height / 2,
  };
};
