import { createGlobalStyle } from 'styled-components';

import { createColorDeclarations } from './css/createColorDeclarations';
import { darkColors, lightColors } from './tokens';

export const GlobalStyle = createGlobalStyle`
  :root {
    color-scheme: light;
    ${createColorDeclarations(lightColors)}
  }

  @media (prefers-color-scheme: dark) {
    :root:not([data-color-mode='light']) {
      color-scheme: dark;
      ${createColorDeclarations(darkColors)}
    }
  }

  :root[data-color-mode='dark'] {
    color-scheme: dark;
    ${createColorDeclarations(darkColors)}
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.colors.surface.canvas};
    color: ${({ theme }) => theme.colors.text.primary};
    font-family: ${({ theme }) => theme.typography.family.body};
    font-size: ${({ theme }) => theme.typography.size.body};
    line-height: ${({ theme }) => theme.typography.lineHeight.body};
  }

  h1,
  h2,
  h3,
  p {
    margin: 0;
  }

  h1,
  h2,
  h3 {
    font-family: ${({ theme }) => theme.typography.family.display};
    line-height: ${({ theme }) => theme.typography.lineHeight.tight};
    text-wrap: balance;
  }

  button,
  input,
  select,
  textarea {
    font: inherit;
  }

  :focus-visible {
    outline: ${({ theme }) => theme.borders.focus} solid
      ${({ theme }) => theme.colors.border.focus};
    outline-offset: ${({ theme }) => theme.borders.thick};
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: ${({ theme }) => theme.motion.duration.none} !important;
      transition-duration: ${({ theme }) => theme.motion.duration.none} !important;
    }
  }
`;
