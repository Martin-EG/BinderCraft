import styled from 'styled-components';

export const Viewer = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;
`;

export const Surface = styled.div<{ readonly $isDraggingCard: boolean }>`
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface.muted};
  cursor: ${({ $isDraggingCard }) => ($isDraggingCard ? 'grabbing' : 'auto')};
  user-select: none;

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    aspect-ratio: 8 / 5;
  }
`;

export const DraggedCard = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: ${({ theme }) => theme.sizes.thumbnail};
  aspect-ratio: 63 / 88;
  border-radius: ${({ theme }) => theme.radius.xs};
  box-shadow: ${({ theme }) => theme.shadows.dialog};
  pointer-events: none;
  transform: translate(calc(var(--drag-x) - 50%), calc(var(--drag-y) - 50%));
  container-type: inline-size;
`;

export const ControlBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const Hint = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
