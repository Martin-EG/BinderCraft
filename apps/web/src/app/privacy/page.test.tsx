import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import PrivacyPage from './page';

describe('PrivacyPage', () => {
  it('renders its document', () => {
    renderFeature(<PrivacyPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Privacy notice' }),
    ).toBeVisible();
  });
});
