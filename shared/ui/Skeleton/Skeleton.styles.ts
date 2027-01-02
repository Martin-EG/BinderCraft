import styled, { keyframes } from 'styled-components';

import { opacity } from '../../design/tokens';

const pulse = keyframes`
  50% {
    opacity: ${opacity.skeletonPeak};
  }
`;

export const Placeholder = styled.span`
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: currentcolor;
  opacity: ${({ theme }) => theme.opacity.skeleton};
  animation: ${pulse} ${({ theme }) => theme.motion.duration.pulse} ease-in-out infinite;
  pointer-events: none;
`;
