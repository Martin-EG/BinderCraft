import styled from 'styled-components';

import type { CardTone } from '../types/art';

export const CardFace = styled.rect<{ readonly $tone: CardTone }>`
  fill: ${({ $tone, theme }) =>
    $tone === 'sun' ? theme.colors.brand.accent : theme.colors.card[$tone]};
  stroke: ${({ theme }) => theme.colors.artwork.paper};
  stroke-width: 2;
`;

export const CardInk = styled.g`
  fill: ${({ theme }) => theme.colors.binder.cardText};
`;
