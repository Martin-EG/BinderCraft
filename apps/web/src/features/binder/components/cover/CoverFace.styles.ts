import styled from 'styled-components';

import type { CoverColor } from '@bindercraft/domain';
import type { RelativeRect, SizeMm } from '@bindercraft/geometry';
import { toPosition } from '@features/common/components/InsertFrame.styles';

export const CoverSurface = styled.span.attrs<{
  readonly $color: CoverColor;
  readonly $size: SizeMm;
}>(({ $size }) => ({ style: { aspectRatio: `${$size.width} / ${$size.height}` } }))`
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  border-radius: ${({ theme }) =>
    `${theme.radius.xs} ${theme.radius.lg} ${theme.radius.lg} ${theme.radius.xs}`};
  background: ${({ $color, theme }) => theme.colors.cover[$color]};
  box-shadow: ${({ theme }) => theme.shadows.binder};
  color: ${({ $color, theme }) => theme.colors.coverText[$color]};
  container-type: inline-size;
`;

const CoverArea = styled.span.attrs<{ readonly $rect: RelativeRect }>(({ $rect }) => ({
  style: toPosition($rect),
}))`
  position: absolute;
`;

export const CoverHinge = styled(CoverArea)`
  background: ${({ theme }) => theme.colors.shadow.strong};
`;

export const CoverCardArea = styled(CoverArea)`
  container-type: inline-size;
`;

export const CoverTitle = styled(CoverArea)<{ readonly $fontShare: number }>`
  display: grid;
  align-content: center;
  overflow: hidden;
  font-family: ${({ theme }) => theme.typography.family.display};
  font-size: ${({ $fontShare }) => $fontShare * 100}cqw;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  line-height: ${({ theme }) => theme.typography.lineHeight.tight};
  text-align: center;
  white-space: nowrap;
`;
