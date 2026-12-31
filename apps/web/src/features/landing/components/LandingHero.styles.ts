import Link from 'next/link';
import styled from 'styled-components';

export const HeroBand = styled.div`
  overflow: hidden;
  background: linear-gradient(
    to right,
    ${({ theme }) => theme.colors.brand.spine} ${({ theme }) => theme.spacing.xs},
    ${({ theme }) => theme.colors.brand.surface} 0
  );
  color: ${({ theme }) => theme.colors.brand.text};
`;

export const HeroLayout = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  width: min(100%, ${({ theme }) => theme.sizes.page});
  margin-inline: auto;
  padding: ${({ theme }) =>
    `${theme.spacing.sm} ${theme.spacing.md} ${theme.spacing.xl} ${theme.spacing.lg}`};

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: center;
    gap: ${({ theme }) => theme.spacing.xxl};
    padding-block: ${({ theme }) => theme.spacing.xxxl};
  }
`;

export const HeroCopy = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-row: 1;
    gap: ${({ theme }) => theme.spacing.lg};
  }
`;

export const HeroTitle = styled.h1`
  font-size: ${({ theme }) => theme.typography.size.display};
`;

export const HeroLede = styled.p`
  margin-top: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.brand.textSoft};
`;

export const HeroNote = styled.p`
  color: ${({ theme }) => theme.colors.brand.textSoft};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const BrandLink = styled(Link)`
  color: ${({ theme }) => theme.colors.brand.text};

  &:focus-visible {
    outline-color: ${({ theme }) => theme.colors.brand.accent};
  }
`;
