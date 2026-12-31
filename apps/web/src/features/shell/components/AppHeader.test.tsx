import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { AppHeader } from './AppHeader';

vi.mock('next/navigation', () => ({ usePathname: () => '/binders' }));

describe('AppHeader', () => {
  it('links home and offers the theme control', () => {
    renderFeature(<AppHeader />);

    expect(screen.getByRole('link', { name: 'BinderCraft' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('button', { name: 'Dark theme' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeVisible();
  });
});
