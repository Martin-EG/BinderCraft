import styled from 'styled-components';

export const LayerActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
`;

export const LayerHeading = styled.h3`
  font-size: ${({ theme }) => theme.typography.size.body};
  overflow-wrap: anywhere;
`;
