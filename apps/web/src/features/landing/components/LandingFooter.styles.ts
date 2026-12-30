import styled from 'styled-components';

import { BrandLink } from './LandingHero.styles';

export const FooterBand = styled.footer`
  background: ${({ theme }) => theme.colors.brand.surface};
  color: ${({ theme }) => theme.colors.brand.text};
`;

export const FooterLayout = styled.div`
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.spacing.lg};
  width: min(100%, ${({ theme }) => theme.sizes.page});
  margin-inline: auto;
  padding: ${({ theme }) => `${theme.spacing.xxl} ${theme.spacing.md}`};
`;

export const FooterTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.size.title};
`;

export const AccentLink = styled(BrandLink)`
  display: inline-flex;
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.control};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.brand.accent};
  color: ${({ theme }) => theme.colors.brand.onAccent};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.colors.brand.accentHover};
  }
`;

export const FooterLinks = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
`;

export const FooterNote = styled.p`
  max-width: ${({ theme }) => theme.sizes.form};
  color: ${({ theme }) => theme.colors.brand.textSoft};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
