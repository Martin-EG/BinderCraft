import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { AuthScreen } from './AuthScreen';

describe('AuthScreen', () => {
  it('shows its heading, content and links', async () => {
    const { container } = renderWithDesign(
      <AuthScreen
        description="Welcome back"
        links={[{ href: '/signup', label: 'Create an account' }]}
        title="Sign in"
      >
        Form
      </AuthScreen>,
    );

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/signup',
    );
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('keeps only the legal links without account links', () => {
    renderWithDesign(<AuthScreen description="Sent" title="Check your email" />);

    expect(
      screen.queryByRole('navigation', { name: 'Check your email' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy' })).toBeVisible();
  });
});
