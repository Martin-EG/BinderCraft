import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { CoverFace } from './CoverFace';

const binder = {
  ...buildBinder([{ front: [[0, 0, 'sample-1']] }]),
  coverCardId: 'sample-1',
};

describe('CoverFace', () => {
  it('shows the featured card and the name', () => {
    const { container } = renderWithCards(<CoverFace binder={binder} />);

    expect(screen.getByText('Mossfang')).toBeVisible();
    expect(screen.getByText('Test binder')).toBeVisible();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('hides the name and a card that left the binder', () => {
    renderWithCards(
      <CoverFace
        binder={{ ...binder, hasCoverTitle: false, leaves: buildBinder().leaves }}
      />,
    );

    expect(screen.queryByText('Mossfang')).toBeNull();
    expect(screen.queryByText('Test binder')).toBeNull();
  });
});
