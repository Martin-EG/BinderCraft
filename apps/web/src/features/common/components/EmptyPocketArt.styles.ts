import styled from 'styled-components';

import { pocketSurface } from '@features/common/components/pocketSurface.styles';

export const BinderStrip = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  width: min(100%, ${({ theme }) => theme.sizes.dialog});
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.binder.page};
  box-shadow: ${({ theme }) => theme.shadows.binder};
`;

export const BinderHoles = styled.div`
  display: grid;
  align-content: space-around;
`;

export const BinderHole = styled.span`
  width: ${({ theme }) => theme.spacing.sm};
  height: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.radius.round};
  background: ${({ theme }) => theme.colors.surface.canvas};
`;

export const StripPocket = styled.div`
  ${pocketSurface}
  position: relative;
  display: grid;
  flex: 1;
  aspect-ratio: 63 / 88;
  font-family: ${({ theme }) => theme.typography.family.display};
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  line-height: ${({ theme }) => theme.typography.lineHeight.tight};
`;

export const StripNumber = styled.span`
  place-self: center;
  font-size: ${({ theme }) => theme.typography.size.pocketDisplay};
`;

interface StripCardProps {
  readonly $tone: 'coral' | 'sky';
}

export const StripCard = styled.div<StripCardProps>`
  display: grid;
  margin: ${({ theme }) => theme.spacing.xxs};
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ $tone, theme }) => theme.colors.card[$tone]};
  color: ${({ theme }) => theme.colors.binder.cardText};
`;
