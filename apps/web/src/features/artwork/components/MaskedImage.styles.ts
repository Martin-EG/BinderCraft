import styled from 'styled-components';

import type { PointMm } from '@bindercraft/geometry';

import type { LayerPositionProps } from './InsertPreview.styles';
import { layerPosition } from './InsertPreview.styles';

interface MaskProps extends LayerPositionProps {
  readonly $points: readonly PointMm[];
}

const toClipPath = (points: readonly PointMm[]): string =>
  `polygon(${points.map(({ x, y }) => `${x * 100}% ${y * 100}%`).join(', ')})`;

export const Mask = styled.span.attrs<MaskProps>(({ $points, ...position }) => ({
  style: { ...layerPosition(position).style, clipPath: toClipPath($points) },
}))`
  position: absolute;
`;
