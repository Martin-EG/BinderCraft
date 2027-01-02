import styled from 'styled-components';

export const RangeLabel = styled.label`
  display: grid;
  grid-template-columns: 1fr auto;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
`;

export const RangeValue = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-variant-numeric: tabular-nums;
`;

export const RangeInput = styled.input`
  grid-column: 1 / -1;
  width: 100%;
  min-height: ${({ theme }) => theme.sizes.controlCompact};
  margin: 0;
  accent-color: ${({ theme }) => theme.colors.interactive.primary};

  &:disabled {
    cursor: not-allowed;
    opacity: ${({ theme }) => theme.opacity.disabled};
  }
`;
