import styled from 'styled-components';

import type { SizeMm } from '@bindercraft/geometry';

export const Stage = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const StageBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

export const ZoomLevel = styled.output`
  min-width: ${({ theme }) => theme.spacing.xxl};
  font-size: ${({ theme }) => theme.typography.size.caption};
  text-align: center;
`;

interface ViewportProps {
  readonly $isZoomed: boolean;
  readonly $page: SizeMm;
}

// The shadow of the page would be cut off if it always scrolled.
export const StageViewport = styled.div<ViewportProps>`
  aspect-ratio: ${({ $page }) => `${$page.width} / ${$page.height}`};
  overflow: ${({ $isZoomed }) => ($isZoomed ? 'auto' : 'visible')};
  border-radius: ${({ theme }) => theme.radius.sm};
  overscroll-behavior: contain;
`;

export const StageContent = styled.div.attrs<{ readonly $zoom: number }>(({ $zoom }) => ({
  style: { width: `${$zoom}%` },
}))``;
