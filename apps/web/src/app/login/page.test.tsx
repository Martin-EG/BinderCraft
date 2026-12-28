import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import SignInPage from './page';

describe('SignInPage', () => {
  it('passes link failures to the screen', async () => {
    const searchParams = Promise.resolve({ error: 'link', next: ['/a', '/b'] });
    renderFeature(await SignInPage({ searchParams }));

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('link expired');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('confirms a deleted account', async () => {
    const searchParams = Promise.resolve({ account: 'deleted' });
    renderFeature(await SignInPage({ searchParams }));

    expect(screen.getByRole('status')).toHaveTextContent('Your account was deleted.');
  });
});
