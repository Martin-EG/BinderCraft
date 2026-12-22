import { createColorReferences } from './css/createColorReferences';
import {
  borders,
  breakpoints,
  lightColors,
  motion,
  radius,
  shadows,
  sizes,
  spacing,
  typography,
} from './tokens';

export const theme = {
  borders,
  breakpoints,
  colors: createColorReferences(lightColors),
  motion,
  radius,
  shadows,
  sizes,
  spacing,
  typography,
};

export type AppTheme = typeof theme;

declare module 'styled-components' {
  export interface DefaultTheme extends AppTheme {}
}
