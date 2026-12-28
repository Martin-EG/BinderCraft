import styled from 'styled-components';

import type { CoverColor } from '@bindercraft/domain';

export const Stage = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
  min-width: 0;
`;

export const OpenBinder = styled.div<{ readonly $color: CoverColor }>`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ $color, theme }) => theme.colors.cover[$color]};
  box-shadow: ${({ theme }) => theme.shadows.binder};

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const TurnArea = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const LeafToolbars = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const InsideCover = styled.div`
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.colors.binder.pocketNumber};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
