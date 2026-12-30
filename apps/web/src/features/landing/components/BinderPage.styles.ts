import styled from 'styled-components';

export const PageSvg = styled.svg`
  display: block;
  width: 100%;
  height: auto;
`;

export const PageSheet = styled.rect`
  fill: ${({ theme }) => theme.colors.binder.page};
`;

export const Pocket = styled.rect`
  fill: ${({ theme }) => theme.colors.binder.pocket};
`;

export const PocketEdge = styled.rect`
  fill: none;
  stroke: ${({ theme }) => theme.colors.binder.rim};
  stroke-width: 0.8;
`;

export const PocketSheen = styled.path`
  fill: ${({ theme }) => theme.colors.binder.sheen};
`;
