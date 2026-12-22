import styled from 'styled-components';

export const AuthLayout = styled.main`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  width: min(100%, ${({ theme }) => theme.sizes.sidebar});
  margin-inline: auto;
  padding: ${({ theme }) => `${theme.spacing.xxxl} ${theme.spacing.md}`};
  box-sizing: content-box;
  max-width: calc(100% - ${({ theme }) => theme.spacing.xl});
`;

export const AuthTitle = styled.h1`
  font-size: ${({ theme }) => theme.typography.size.title};
`;

export const AuthDescription = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;

export const AuthLinks = styled.nav`
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.spacing.xs};
`;
