import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { LegalSectionView } from './LegalSectionView';

describe('LegalSectionView', () => {
  it('shows a heading with its list and paragraphs', () => {
    renderWithDesign(
      <LegalSectionView
        section={{ items: ['Email'], paragraphs: ['Kept safe.'], title: 'Data' }}
      />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Data' })).toBeVisible();
    expect(screen.getByRole('listitem')).toHaveTextContent('Email');
    expect(screen.getByText('Kept safe.')).toBeVisible();
  });

  it('leaves out an empty list', () => {
    renderWithDesign(<LegalSectionView section={{ title: 'Data' }} />);

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
