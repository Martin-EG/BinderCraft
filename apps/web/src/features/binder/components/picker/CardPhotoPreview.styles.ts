import styled from 'styled-components';

import type { SizeMm } from '@bindercraft/geometry';

export const PhotoFrame = styled.div<{ readonly $size: SizeMm }>`
  position: relative;
  justify-self: center;
  width: ${({ theme }) => theme.sizes.cardPreview};
  aspect-ratio: ${({ $size }) => `${$size.width} / ${$size.height}`};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.sm};
  outline: ${({ theme }) => theme.borders.thick} solid
    ${({ theme }) => theme.colors.border.control};
`;
