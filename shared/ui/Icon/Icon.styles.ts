import styled from 'styled-components';

import type { IconSize } from './Icon.types';

export const Svg = styled.svg<{ readonly $size: IconSize }>`
  flex: none;
  width: ${({ $size, theme }) =>
    $size === 'large' ? theme.sizes.iconLarge : theme.sizes.icon};
  aspect-ratio: 1;
  fill: none;
  stroke: currentcolor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
`;
