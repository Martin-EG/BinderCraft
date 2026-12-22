import { AuthApiError } from '@supabase/supabase-js';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { SignUpScreen } from './SignUpScreen';

const email = 'collector@example.com';

const submit = async () => {
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.type(screen.getByLabelText('New password'), 'long-password');
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
};

afterEach(() => vi.restoreAllMocks());

describe('SignUpScreen', () => {
  it('asks the collector to check their email', async () => {
    vi.spyOn(authRepository, 'signUp').mockResolvedValue();
    renderFeature(<SignUpScreen />);
    await submit();

    expect(
      await screen.findByRole('heading', { name: 'Check your email' }),
    ).toBeVisible();
    expect(screen.getByText(new RegExp(email))).toBeVisible();
  });

  it('keeps the form after a failure', async () => {
    vi.spyOn(authRepository, 'signUp').mockRejectedValue(
      new AuthApiError('Slow down', 429, 'over_email_send_rate_limit'),
    );
    renderFeature(<SignUpScreen />);
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts');
    expect(screen.getByLabelText('Email')).toHaveValue(email);
  });
});
