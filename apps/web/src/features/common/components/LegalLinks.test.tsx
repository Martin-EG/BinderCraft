import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { LegalLinks } from './LegalLinks';

describe('LegalLinks', () => {
  it('leads to the privacy notice, the terms and the help page', async () => {
    const { container } = renderWithDesign(<LegalLinks />);

    expect(
      screen.getByRole('navigation', { name: 'Privacy, terms and help' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute(
      'href',
      '/support',
    );
    expect(await getAxeViolations(container)).toEqual([]);
  });
});
