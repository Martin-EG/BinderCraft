import styled, { css, keyframes } from 'styled-components';

import { HALF_WIDTH, PAGE } from '../data/binderPage';

const turnPage = keyframes`
  from {
    transform: rotateY(0deg);
  }
`;

export const BinderCover = styled.div`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.xs};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.brand.spine};
  box-shadow: ${({ theme }) => theme.shadows.binder};
`;

export const BinderSpread = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  aspect-ratio: ${2 * HALF_WIDTH} / ${PAGE.height};
  perspective: ${({ theme }) => theme.sizes.perspective};
`;

// At rest the page is already turned, so nothing moves with reduced motion.
export const TurningLeaf = styled.div`
  position: absolute;
  inset: 0 0 0 50%;
  transform: rotateY(-180deg);
  transform-origin: left center;
  transform-style: preserve-3d;
  animation: ${turnPage} ${({ theme }) => theme.motion.duration.pageTurn} ease-in-out
    ${({ theme }) => theme.motion.delay.pageTurn} backwards;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const leafFace = css`
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
`;

export const LeafFront = styled.div`
  ${leafFace}
`;

export const LeafBack = styled.div`
  ${leafFace}
  transform: rotateY(180deg);
`;
