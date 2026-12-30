import { AuthApiError } from '@supabase/supabase-js';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { SignInScreen } from './SignInScreen';

vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

const signIn = async () => {
  await userEvent.type(screen.getByLabelText('Email'), 'collector@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'secret');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(navigateTo).mockClear();
});

describe('SignInScreen', () => {
  it.each([
    ['/binders/1', '/binders/1'],
    ['//evil.test', '/binders'],
    [undefined, '/binders'],
  ])('continues from %s to %s', async (nextPath, expected) => {
    vi.spyOn(authRepository, 'signIn').mockResolvedValue();
    vi.spyOn(authRepository, 'saveMissingLocale').mockResolvedValue();
    renderFeature(<SignInScreen nextPath={nextPath} />);
    await signIn();

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith(expected));
  });

  it('stays on the page after a failure', async () => {
    vi.spyOn(authRepository, 'signIn').mockRejectedValue(
      new AuthApiError('Invalid', 400, 'invalid_credentials'),
    );
    renderFeature(<SignInScreen />);
    await signIn();

    expect(await screen.findByRole('alert')).toHaveTextContent('not correct');
    expect(navigateTo).not.toHaveBeenCalled();
  });

  it('explains a failed email link', () => {
    renderFeature(<SignInScreen hasLinkError />);

    expect(screen.getByRole('alert')).toHaveTextContent('link expired');
  });
});
