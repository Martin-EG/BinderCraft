import type { RectMm, SizeMm } from '@bindercraft/geometry';
import { toRelativeRect } from '@bindercraft/geometry';

import { getTextBounds } from '../data/getTextBounds';
import { layoutText } from '../data/layoutText';
import { getTextWeight, TEXT_UNITS, textFamilies } from '../data/textStyle';
import { useTextFont } from '../hooks/useTextFont';
import type { TextLayer } from '../types/layer';
import { TextGraphic } from './LayerText.styles';

interface LayerTextProps {
  readonly artboard: SizeMm;
  readonly insert: RectMm;
  readonly layer: TextLayer;
}

const textAnchors = { center: 'middle', left: 'start', right: 'end' } as const;

export const LayerText = ({ artboard, insert, layer }: LayerTextProps) => {
  useTextFont(layer);
  const { anchor, height, lines, width } = layoutText(layer);
  const bounds = getTextBounds(layer, artboard);
  const rect = { ...bounds, x: bounds.x - insert.x, y: bounds.y - insert.y };

  return (
    <TextGraphic
      $opacity={layer.opacity}
      $rect={toRelativeRect(rect, insert)}
      $rotation={layer.rotation}
      aria-hidden
      fill={layer.color}
      fontFamily={textFamilies[layer.font]}
      fontSize={TEXT_UNITS}
      fontWeight={getTextWeight(layer)}
      preserveAspectRatio="none"
      textAnchor={textAnchors[layer.align]}
      viewBox={`0 0 ${width} ${height}`}
    >
      {lines.map(({ baseline, text }) => (
        <text key={baseline} x={anchor} y={baseline}>
          {text}
        </text>
      ))}
    </TextGraphic>
  );
};
