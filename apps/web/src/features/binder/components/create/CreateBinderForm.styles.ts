import styled from 'styled-components';

import type { CoverColor } from '@bindercraft/domain';

export const CreateForm = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xl};
  justify-items: start;
  max-width: ${({ theme }) => theme.sizes.form};

  > div {
    width: 100%;
  }
`;

export const ColorSwatch = styled.span<{ readonly $color: CoverColor }>`
  width: ${({ theme }) => theme.sizes.swatch};
  height: ${({ theme }) => theme.sizes.swatch};
  border-radius: ${({ theme }) => theme.radius.round};
  background: ${({ $color, theme }) => theme.colors.cover[$color]};
`;
