import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import TermsPage from './page';

describe('TermsPage', () => {
  it('renders its document', () => {
    renderFeature(<TermsPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Terms of use' })).toBeVisible();
  });
});
