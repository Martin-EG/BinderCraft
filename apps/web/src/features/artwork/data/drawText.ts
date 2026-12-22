import type { TextLayer } from '../types/layer';
import { layoutText } from './layoutText';
import { getTextFont } from './textStyle';

export const drawText = (
  context: CanvasRenderingContext2D,
  layer: TextLayer,
  width: number,
): void => {
  const layout = layoutText(layer);
  const scale = width / layout.width;
  context.scale(scale, scale);
  context.fillStyle = layer.color;
  context.font = getTextFont(layer);
  context.textAlign = layer.align;
  context.textBaseline = 'alphabetic';
  layout.lines.forEach(({ baseline, text }) =>
    context.fillText(
      text,
      layout.anchor - layout.width / 2,
      baseline - layout.height / 2,
    ),
  );
};
