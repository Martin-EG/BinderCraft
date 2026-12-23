import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import ResetPasswordPage from './page';

describe('ResetPasswordPage', () => {
  it('renders its screen', () => {
    renderFeature(<ResetPasswordPage />);

    expect(screen.getByRole('heading', { name: 'Choose a new password' })).toBeVisible();
  });
});
