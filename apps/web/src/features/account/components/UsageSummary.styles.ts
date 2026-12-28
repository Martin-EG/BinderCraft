import styled from 'styled-components';

export const UsageList = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.lg}`};
  margin: 0;

  dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
`;
