import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import SupportPage from './page';

describe('SupportPage', () => {
  it('renders its document', () => {
    renderFeature(<SupportPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Help and support' }),
    ).toBeVisible();
  });
});
