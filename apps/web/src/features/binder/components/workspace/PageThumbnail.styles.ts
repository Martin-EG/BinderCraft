import styled from 'styled-components';

import type { SizeMm } from '@bindercraft/geometry';
import type { CardTone } from '@features/cards/types/cardTone';

export const ThumbnailPage = styled.span<{
  readonly $isBlank?: boolean;
  readonly $size: SizeMm;
}>`
  position: relative;
  display: block;
  width: ${({ theme }) => theme.sizes.thumbnail};
  aspect-ratio: ${({ $size }) => `${$size.width} / ${$size.height}`};
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ $isBlank, theme }) =>
    $isBlank ? 'transparent' : theme.colors.binder.page};
`;

export const ThumbnailCard = styled.span<{ readonly $tone: CardTone }>`
  position: absolute;
  inset: 0;
  background: ${({ $tone, theme }) => theme.colors.card[$tone]};
`;
