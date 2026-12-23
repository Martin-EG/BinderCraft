import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import SignUpPage from './page';

describe('SignUpPage', () => {
  it('renders its screen', () => {
    renderFeature(<SignUpPage />);

    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });
});
