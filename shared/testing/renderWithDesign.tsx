import { render } from '@testing-library/react';
import type { ReactElement } from 'react';

import { DesignProvider } from '../design';

export const renderWithDesign = (element: ReactElement) =>
  render(element, { wrapper: DesignProvider });
