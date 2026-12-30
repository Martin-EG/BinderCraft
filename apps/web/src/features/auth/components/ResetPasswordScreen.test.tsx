import { AuthApiError } from '@supabase/supabase-js';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { ResetPasswordScreen } from './ResetPasswordScreen';

vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

const submit = async () => {
  await userEvent.type(screen.getByLabelText('New password'), 'long-password');
  await userEvent.click(screen.getByRole('button', { name: 'Save password' }));
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(navigateTo).mockClear();
});

describe('ResetPasswordScreen', () => {
  it('opens the library after saving', async () => {
    vi.spyOn(authRepository, 'updatePassword').mockResolvedValue();
    renderFeature(<ResetPasswordScreen />);
    await submit();

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/binders'));
  });

  it('explains a rejected password', async () => {
    vi.spyOn(authRepository, 'updatePassword').mockRejectedValue(
      new AuthApiError('Same', 422, 'same_password'),
    );
    renderFeature(<ResetPasswordScreen />);
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('not used before');
  });
});
