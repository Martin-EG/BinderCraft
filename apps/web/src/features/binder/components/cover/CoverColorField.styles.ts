import styled from 'styled-components';

import type { CoverColor } from '@bindercraft/domain';

export const ColorSwatch = styled.span<{ readonly $color: CoverColor }>`
  width: ${({ theme }) => theme.sizes.swatch};
  height: ${({ theme }) => theme.sizes.swatch};
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.control};
  border-radius: ${({ theme }) => theme.radius.round};
  background: ${({ $color, theme }) => theme.colors.cover[$color]};
`;
