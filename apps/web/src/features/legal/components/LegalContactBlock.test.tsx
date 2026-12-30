import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { LegalContactBlock } from './LegalContactBlock';

describe('LegalContactBlock', () => {
  it('links the support email and names the operator', () => {
    renderWithDesign(
      <LegalContactBlock
        contact={{ operator: 'Ana Example', supportEmail: 'help@example.com' }}
      />,
    );

    expect(screen.getByRole('link', { name: 'help@example.com' })).toHaveAttribute(
      'href',
      'mailto:help@example.com',
    );
    expect(screen.getByText(/Ana Example/)).toBeVisible();
  });

  it('says when no email is published', () => {
    renderWithDesign(
      <LegalContactBlock contact={{ operator: null, supportEmail: null }} />,
    );

    expect(
      screen.getByText('The support email has not been published yet.'),
    ).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText(/Responsible/)).not.toBeInTheDocument();
  });
});
