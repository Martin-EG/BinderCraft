import styled from 'styled-components';

import type { CoverColor } from '@bindercraft/domain';

export const ThumbnailNavigation = styled.nav`
  min-width: 0;
`;

export const Strip = styled.ol`
  position: relative;
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  margin: 0;
  padding: ${({ theme }) => theme.spacing.xs};
  overflow-x: auto;
  list-style: none;

  @media (prefers-reduced-motion: no-preference) {
    scroll-behavior: smooth;
  }
`;

export const ThumbnailButton = styled.button`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xxs};
  justify-items: center;
  padding: ${({ theme }) => theme.spacing.xxs};
  border: ${({ theme }) => theme.borders.thick} solid transparent;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
  font-variant-numeric: tabular-nums;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.interactive.quietHover};
  }

  &[aria-current='true'] {
    border-color: ${({ theme }) => theme.colors.interactive.primary};
    color: ${({ theme }) => theme.colors.text.primary};
    font-weight: ${({ theme }) => theme.typography.weight.bold};
  }
`;

export const ThumbnailSpread = styled.span<{ readonly $color: CoverColor }>`
  display: flex;
  gap: ${({ theme }) => theme.borders.thick};
  padding: ${({ theme }) => theme.spacing.xxs};
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ $color, theme }) => theme.colors.cover[$color]};
`;
