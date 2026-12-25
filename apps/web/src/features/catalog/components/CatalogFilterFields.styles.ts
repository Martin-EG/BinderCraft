import styled from 'styled-components';

export const SearchRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: ${({ theme }) => theme.spacing.xs};
`;

export const FilterOptions = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};

  &[hidden] {
    display: none;
  }
`;
