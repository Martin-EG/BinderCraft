import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ColorModeToggle } from './ColorModeToggle';

afterEach(() => {
  delete document.documentElement.dataset.colorMode;
  localStorage.clear();
});

describe('ColorModeToggle', () => {
  it('switches the document theme and exposes its state', async () => {
    renderWithDesign(<ColorModeToggle />);
    const toggle = screen.getByRole('button', { name: 'Dark theme' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveAttribute('data-color-mode', 'dark');
  });
});
