import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { accountRepository } from '@features/account/data/accountRepository';
import { renderFeature } from '@features/common/testing/renderFeature';

import AccountPage from './page';

it('renders the account', () => {
  vi.spyOn(accountRepository, 'getEmail').mockResolvedValue(null);
  renderFeature(<AccountPage />);

  expect(screen.getByRole('heading', { name: 'Account', level: 1 })).toBeVisible();
});
