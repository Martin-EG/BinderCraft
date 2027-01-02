import styled from 'styled-components';

import type { RelativeRect, SizeMm } from '@bindercraft/geometry';

const toPercent = (fraction: number): string => `${fraction * 100}%`;

export const FaceSurface = styled.div<{ readonly $size: SizeMm }>`
  position: relative;
  aspect-ratio: ${({ $size }) => `${$size.width} / ${$size.height}`};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.binder.page};
  box-shadow: ${({ theme }) => theme.shadows.binder};
`;

export const ArtPocket = styled.button<{ readonly $rect: RelativeRect }>`
  position: absolute;
  top: ${({ $rect }) => toPercent($rect.top)};
  left: ${({ $rect }) => toPercent($rect.left)};
  width: ${({ $rect }) => toPercent($rect.width)};
  height: ${({ $rect }) => toPercent($rect.height)};
  padding: 0;
  container-type: inline-size;
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.binder.pocketBorder};
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.binder.pocket};
  color: ${({ theme }) => theme.colors.binder.pocketNumber};
  font-size: ${({ theme }) => theme.typography.size.pocket};
  cursor: pointer;

  &[aria-pressed='true'],
  &:focus-visible {
    outline: ${({ theme }) => theme.borders.thick} solid
      ${({ theme }) => theme.colors.binder.selection};
    outline-offset: 0;
  }
`;

export const MutedPocket = styled(ArtPocket)`
  opacity: ${({ theme }) => theme.opacity.muted};

  &:hover,
  &:focus-visible {
    opacity: 1;
  }
`;
