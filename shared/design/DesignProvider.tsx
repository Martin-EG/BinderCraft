import type { ReactNode } from 'react';
import { ThemeProvider } from 'styled-components';

import { GlobalStyle } from './GlobalStyle.styles';
import { theme } from './theme';

interface DesignProviderProps {
  readonly children: ReactNode;
}

export const DesignProvider = ({ children }: DesignProviderProps) => (
  <ThemeProvider theme={theme}>
    <GlobalStyle />
    {children}
  </ThemeProvider>
);
