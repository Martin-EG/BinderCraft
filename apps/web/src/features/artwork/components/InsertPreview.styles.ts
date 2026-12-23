import styled from 'styled-components';

import type { RelativeRect } from '@bindercraft/geometry';
import { toPosition } from '@features/common/components/InsertFrame.styles';

interface PaperProps {
  readonly $color?: string;
  readonly $opacity?: number;
}

export const Paper = styled.span.attrs<PaperProps>(({ $color, $opacity = 100 }) => ({
  style: { backgroundColor: $color, opacity: $opacity / 100 },
}))`
  position: absolute;
  inset: 0;
  background: ${({ theme }) => theme.colors.artwork.paper};
`;

export interface LayerPositionProps {
  readonly $opacity: number;
  readonly $rect: RelativeRect;
  readonly $rotation: number;
}

export const layerPosition = ({ $opacity, $rect, $rotation }: LayerPositionProps) => ({
  style: {
    ...toPosition($rect),
    opacity: $opacity / 100,
    transform: `rotate(${$rotation}deg)`,
  },
});

export const LayerImage = styled.img.attrs<LayerPositionProps>(layerPosition)`
  position: absolute;
  max-width: none;
`;
