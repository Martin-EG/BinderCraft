import styled from 'styled-components';

import type { SizeMm } from '@bindercraft/geometry';

export const FaceSurface = styled.div<{ readonly $size: SizeMm }>`
  position: relative;
  aspect-ratio: ${({ $size }) => `${$size.width} / ${$size.height}`};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.binder.page};
`;
