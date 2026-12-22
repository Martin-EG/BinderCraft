import styled from 'styled-components';

import type { RelativeRect } from '@bindercraft/geometry';

const toPercent = (fraction: number): string => `${fraction * 100}%`;

const toPosition = ({ height, left, top, width }: RelativeRect) => ({
  height: toPercent(height),
  left: toPercent(left),
  top: toPercent(top),
  width: toPercent(width),
});

export const InsertWindow = styled.span.attrs<{ readonly $rect: RelativeRect }>(
  ({ $rect }) => ({ style: toPosition($rect) }),
)`
  position: absolute;
  overflow: hidden;
`;

export const InsertImage = styled.img.attrs<{ readonly $rect: RelativeRect }>(
  ({ $rect }) => ({ style: toPosition($rect) }),
)`
  position: absolute;
  max-width: none;
`;

export const Paper = styled.span`
  position: absolute;
  inset: 0;
  background: ${({ theme }) => theme.colors.artwork.paper};
`;

interface LayerImageProps {
  readonly $opacity: number;
  readonly $rect: RelativeRect;
  readonly $rotation: number;
}

export const LayerImage = styled.img.attrs<LayerImageProps>(
  ({ $opacity, $rect, $rotation }) => ({
    style: {
      ...toPosition($rect),
      opacity: $opacity / 100,
      transform: `rotate(${$rotation}deg)`,
    },
  }),
)`
  position: absolute;
  max-width: none;
`;
