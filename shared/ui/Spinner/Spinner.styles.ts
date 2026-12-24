import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  to {
    transform: rotate(1turn);
  }
`;

export const Ring = styled.span`
  display: inline-block;
  flex: none;
  width: ${({ theme }) => theme.sizes.icon};
  aspect-ratio: 1;
  border: ${({ theme }) => theme.borders.thick} solid currentcolor;
  border-top-color: transparent;
  border-radius: ${({ theme }) => theme.radius.round};
  animation: ${spin} ${({ theme }) => theme.motion.duration.spin} linear infinite;
`;
