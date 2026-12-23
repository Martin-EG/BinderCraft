import { AuthApiError } from '@supabase/supabase-js';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { ForgotPasswordScreen } from './ForgotPasswordScreen';

const email = 'collector@example.com';

const submit = async () => {
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }));
};

afterEach(() => vi.restoreAllMocks());

describe('ForgotPasswordScreen', () => {
  it('asks the collector to check their email', async () => {
    vi.spyOn(authRepository, 'requestReset').mockResolvedValue();
    renderFeature(<ForgotPasswordScreen />);
    await submit();

    expect(
      await screen.findByRole('heading', { name: 'Check your email' }),
    ).toBeVisible();
    expect(screen.getByText(new RegExp(email))).toBeVisible();
  });

  it('keeps the form after a failure', async () => {
    vi.spyOn(authRepository, 'requestReset').mockRejectedValue(
      new AuthApiError('Slow down', 429, 'over_email_send_rate_limit'),
    );
    renderFeature(<ForgotPasswordScreen />);
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts');
    expect(screen.getByLabelText('Email')).toHaveValue(email);
  });
});
