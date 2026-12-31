import { AuthApiError } from '@supabase/supabase-js';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { SignUpScreen } from './SignUpScreen';

const email = 'collector@example.com';

const submit = async () => {
  await userEvent.type(screen.getByLabelText('Invitation code'), 'A1B2-C3D4-E5F6');
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.type(screen.getByLabelText('New password'), 'long-password');
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
};

vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

afterEach(() => vi.restoreAllMocks());

describe('SignUpScreen', () => {
  it('links the terms and privacy notice before the account exists', () => {
    renderFeature(<SignUpScreen />);

    const acceptance = screen.getByText(/you accept the terms/);
    const submitButton = screen.getByRole('button', { name: 'Create account' });
    expect(acceptance.compareDocumentPosition(submitButton)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });

  it('asks the collector to check their email', async () => {
    vi.spyOn(authRepository, 'signUp').mockResolvedValue({ isSignedIn: false });
    renderFeature(<SignUpScreen />);
    await submit();

    expect(
      await screen.findByRole('heading', { name: 'Check your email' }),
    ).toBeVisible();
    expect(screen.getByText(new RegExp(email))).toBeVisible();
  });

  it('opens the app when no confirmation is needed', async () => {
    vi.spyOn(authRepository, 'signUp').mockResolvedValue({ isSignedIn: true });
    renderFeature(<SignUpScreen />);
    await submit();

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/binders'));
    expect(screen.queryByText('Check your email')).not.toBeInTheDocument();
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
