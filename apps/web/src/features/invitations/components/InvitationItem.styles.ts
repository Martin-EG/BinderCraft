import styled from 'styled-components';

export const Item = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  padding-block: ${({ theme }) => theme.spacing.sm};
`;

export const Code = styled.strong`
  display: block;
  font-size: ${({ theme }) => theme.typography.size.subtitle};
  font-variant-numeric: tabular-nums;
`;

export const ItemActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;
