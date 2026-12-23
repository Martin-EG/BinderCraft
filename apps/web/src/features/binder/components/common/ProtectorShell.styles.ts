import styled from 'styled-components';

export const Shell = styled.span`
  position: absolute;
  inset: 0;
  border: ${({ theme }) => theme.borders.focus} solid
    ${({ theme }) => theme.colors.binder.rim};
  border-top-width: 0;
  border-radius: ${({ theme }) => theme.radius.xs};
  pointer-events: none;
`;
