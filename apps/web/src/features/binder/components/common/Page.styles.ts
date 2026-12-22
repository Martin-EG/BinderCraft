import styled from 'styled-components';

export const Page = styled.main`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  width: min(100%, ${({ theme }) => theme.sizes.page});
  margin-inline: auto;
  padding: ${({ theme }) =>
    `${theme.spacing.lg} ${theme.spacing.md} ${theme.spacing.xxxl}`};
`;

export const PageHeading = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
`;

export const PageTitle = styled.h1`
  font-size: ${({ theme }) => theme.typography.size.display};
`;

export const Notice = styled.p`
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.status.errorSurface};
  color: ${({ theme }) => theme.colors.status.error};
`;
