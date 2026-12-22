import Link from 'next/link';
import styled from 'styled-components';

import type { CoverColor } from '@bindercraft/domain';

export const Tile = styled.article`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const Cover = styled(Link)<{ readonly $color: CoverColor }>`
  position: relative;
  display: grid;
  align-items: end;
  aspect-ratio: 5 / 6;
  padding: ${({ theme }) => theme.spacing.lg};
  padding-left: ${({ theme }) => theme.spacing.xxl};
  overflow: hidden;
  border-radius: ${({ theme }) =>
    `${theme.radius.xs} ${theme.radius.lg} ${theme.radius.lg} ${theme.radius.xs}`};
  background: ${({ $color, theme }) => theme.colors.cover[$color]};
  box-shadow: ${({ theme }) => theme.shadows.binder};
  transition: transform ${({ theme }) => theme.motion.duration.regular}
    ${({ theme }) => theme.motion.easing.standard};

  &::before {
    position: absolute;
    inset-block: 0;
    left: 0;
    width: ${({ theme }) => theme.spacing.lg};
    background: ${({ theme }) => theme.colors.shadow.strong};
    content: '';
  }

  &:hover {
    transform: translateY(calc(-1 * ${({ theme }) => theme.spacing.xxs}));
  }
`;

export const TileName = styled.h2`
  overflow-wrap: anywhere;
  font-size: ${({ theme }) => theme.typography.size.subtitle};
`;

export const TileSummary = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const TileActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xxs};
  margin-left: calc(-1 * ${({ theme }) => theme.spacing.sm});
`;
