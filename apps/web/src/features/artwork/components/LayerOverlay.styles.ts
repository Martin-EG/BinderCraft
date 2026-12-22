import styled from 'styled-components';

import type { PointMm, SizeMm } from '@bindercraft/geometry';

export const Overlay = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.sm};
  pointer-events: none;
`;

export const Drawing = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: none;

  * {
    vector-effect: non-scaling-stroke;
  }
`;

export const OutlineCasing = styled.polygon`
  stroke: ${({ theme }) => theme.colors.artwork.paper};
  stroke-width: 4;
`;

export const Outline = styled.polygon`
  stroke: ${({ theme }) => theme.colors.artwork.handle};
  stroke-width: 2;
`;

export const Guide = styled.line`
  stroke: ${({ theme }) => theme.colors.artwork.guide};
  stroke-width: 2;
`;

interface HandleProps {
  readonly $cursor: string;
  readonly $page: SizeMm;
  readonly $point: PointMm;
}

export const Handle = styled.span.attrs<HandleProps>(({ $page, $point }) => ({
  style: {
    left: `${($point.x / $page.width) * 100}%`,
    top: `${($point.y / $page.height) * 100}%`,
  },
}))`
  position: absolute;
  display: grid;
  place-items: center;
  width: ${({ theme }) => theme.sizes.handle};
  height: ${({ theme }) => theme.sizes.handle};
  color: ${({ theme }) => theme.colors.artwork.handle};
  transform: translate(-50%, -50%);
  cursor: ${({ $cursor }) => $cursor};
  pointer-events: auto;
  touch-action: none;
`;

export const CornerMark = styled.span`
  width: ${({ theme }) => theme.spacing.sm};
  height: ${({ theme }) => theme.spacing.sm};
  border: ${({ theme }) => theme.borders.thick} solid currentcolor;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.artwork.paper};
`;

export const RotateMark = styled.span`
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  border: ${({ theme }) => theme.borders.thick} solid currentcolor;
  border-radius: ${({ theme }) => theme.radius.round};
  background: ${({ theme }) => theme.colors.artwork.paper};

  svg {
    width: 70%;
  }
`;
