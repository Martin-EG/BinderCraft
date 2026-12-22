import styled from 'styled-components';

import type { CardTone } from '../../types/cardTone';

export const CardFrame = styled.span`
  position: absolute;
  inset: 3%;
`;

export const CardSurface = styled.span<{ readonly $tone: CardTone }>`
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: auto 1fr;
  gap: 4%;
  padding: 6%;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ $tone, theme }) => theme.colors.card[$tone]};
  color: ${({ theme }) => theme.colors.binder.cardText};
  font-size: ${({ theme }) => theme.typography.size.pocket};
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  line-height: ${({ theme }) => theme.typography.lineHeight.tight};
  text-align: left;
  overflow-wrap: anywhere;
`;

export const ArtworkPlaceholder = styled.span`
  align-self: start;
  aspect-ratio: 4 / 3;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.shadow.soft};
`;
