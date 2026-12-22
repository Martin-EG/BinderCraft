import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { AppHeader } from './AppHeader';

describe('AppHeader', () => {
  it('links home and offers the theme control', () => {
    renderWithDesign(<AppHeader />);

    expect(screen.getByRole('link', { name: 'BinderCraft' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('button', { name: 'Dark theme' })).toBeVisible();
  });
});
