import styled from 'styled-components';

import type { RelativeRect } from '@bindercraft/geometry';

const toPercent = (fraction: number): string => `${fraction * 100}%`;

export const toPosition = ({ height, left, top, width }: RelativeRect) => ({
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
