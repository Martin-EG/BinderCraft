import styled from 'styled-components';

export const EmptyContainer = styled.section`
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.xl};
  border: ${({ theme }) => theme.borders.thick} dashed
    ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radius.lg};
`;

export const EmptyTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.size.title};
`;

export const EmptyDescription = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;
