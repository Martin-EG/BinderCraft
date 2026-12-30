import styled from 'styled-components';

export const Sheet = styled.svg`
  display: block;
  width: min(100%, ${({ theme }) => theme.sizes.tile});
  height: auto;
  margin-inline: auto;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.artwork.paper};
  box-shadow: ${({ theme }) => theme.shadows.binder};
`;

export const CutMarks = styled.path`
  fill: none;
  stroke: ${({ theme }) => theme.colors.binder.cardText};
  stroke-width: 0.6;
`;
