import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import ForgotPasswordPage from './page';

describe('ForgotPasswordPage', () => {
  it('renders its screen', () => {
    renderFeature(<ForgotPasswordPage />);

    expect(screen.getByRole('heading', { name: 'Reset your password' })).toBeVisible();
  });
});
