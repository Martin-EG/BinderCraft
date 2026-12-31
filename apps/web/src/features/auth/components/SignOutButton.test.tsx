import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { SignOutButton } from './SignOutButton';

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }));
vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

beforeEach(() => vi.mocked(usePathname).mockReturnValue('/binders'));
afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(navigateTo).mockClear();
});

describe('SignOutButton', () => {
  it('ends the session and leaves the app', async () => {
    vi.spyOn(authRepository, 'signOut').mockResolvedValue();
    renderFeature(<SignOutButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/login'));
  });

  it('reports a failure', async () => {
    vi.spyOn(authRepository, 'signOut').mockRejectedValue(new Error('Offline'));
    renderFeature(<SignOutButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Sign out failed');
    expect(navigateTo).not.toHaveBeenCalled();
  });

  it('is hidden from visitors', () => {
    vi.mocked(usePathname).mockReturnValue('/login');
    renderFeature(<SignOutButton />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
