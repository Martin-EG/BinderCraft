import styled from 'styled-components';

import type { SizeMm } from '@bindercraft/geometry';

export const CardOption = styled.span.attrs<{ readonly $size: SizeMm }>(({ $size }) => ({
  style: { aspectRatio: `${$size.width} / ${$size.height}` },
}))`
  position: relative;
  display: grid;
  place-items: center;
  width: ${({ theme }) => theme.sizes.thumbnail};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
  text-align: center;
  container-type: inline-size;
`;

export const EmptyNote = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;
