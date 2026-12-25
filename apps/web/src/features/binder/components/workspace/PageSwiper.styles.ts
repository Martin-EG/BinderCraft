import styled from 'styled-components';

export const SwipeTrack = styled.div`
  display: grid;
  overflow: clip;
  touch-action: pan-y pinch-zoom;
`;

export const SwipePage = styled.div`
  grid-area: 1 / 1;
  min-width: 0;
  transform: translateX(
      calc(var(--page-offset) * (100% + ${({ theme }) => theme.spacing.sm}))
    )
    translateX(var(--swipe, 0));
  transition: transform ${({ theme }) => theme.motion.duration.regular}
    ${({ theme }) => theme.motion.easing.standard};

  [data-swiping] > & {
    transition: none;
  }
`;
