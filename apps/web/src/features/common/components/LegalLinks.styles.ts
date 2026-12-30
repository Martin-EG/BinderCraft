import Link from 'next/link';
import styled from 'styled-components';

export const LegalNavigation = styled.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const LegalLink = styled(Link)`
  color: ${({ theme }) => theme.colors.text.secondary};
`;
