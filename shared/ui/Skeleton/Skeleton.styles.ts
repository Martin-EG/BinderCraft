import styled, { keyframes } from 'styled-components';

const pulse = keyframes`
  50% {
    opacity: 0.28;
  }
`;

export const Placeholder = styled.span`
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: currentcolor;
  opacity: 0.12;
  animation: ${pulse} ${({ theme }) => theme.motion.duration.pulse} ease-in-out infinite;
  pointer-events: none;
`;
