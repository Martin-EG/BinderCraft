import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { accountRepository } from '../data/accountRepository';
import { testUsage } from '../testing/testUsage';
import { AccountScreen } from './AccountScreen';

afterEach(() => vi.restoreAllMocks());

describe('AccountScreen', () => {
  it('explains the deletion and asks before it starts', async () => {
    vi.spyOn(accountRepository, 'getEmail').mockResolvedValue('me@example.com');
    vi.spyOn(accountRepository, 'getUsage').mockResolvedValue(testUsage);
    const { container } = renderFeature(<AccountScreen />);

    expect(await screen.findByText('Signed in as me@example.com')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
    expect(await getAxeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    expect(screen.getByRole('dialog')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
