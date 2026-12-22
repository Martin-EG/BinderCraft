import styled from 'styled-components';

export const Navigator = styled.nav`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const SpreadPosition = styled.span`
  font-variant-numeric: tabular-nums;
`;
