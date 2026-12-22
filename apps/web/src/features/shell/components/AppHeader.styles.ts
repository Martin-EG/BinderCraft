import Link from 'next/link';
import styled from 'styled-components';

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: min(100%, ${({ theme }) => theme.sizes.page});
  margin-inline: auto;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
`;

export const Brand = styled(Link)`
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.family.display};
  font-size: ${({ theme }) => theme.typography.size.subtitle};
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  text-decoration: none;
`;

export const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: end;
  gap: ${({ theme }) => theme.spacing.xs};
`;
