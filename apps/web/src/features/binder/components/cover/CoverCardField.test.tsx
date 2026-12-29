import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { CoverCardField } from './CoverCardField';

const front = [
  [0, 0, 'sample-1'],
  [0, 1, 'sample-2'],
  [1, 0, 'sample-1'],
] as const;

describe('CoverCardField', () => {
  it('offers each placed card once and no card', async () => {
    const onChange = vi.fn();
    renderWithCards(
      <CoverCardField
        binder={buildBinder([{ front }])}
        onChange={onChange}
        value="sample-2"
      />,
    );
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: /^Tidewhisk/ })).toBeChecked();

    await userEvent.click(screen.getByRole('radio', { name: /^Mossfang/ }));
    expect(onChange).toHaveBeenLastCalledWith('sample-1');
    await userEvent.click(screen.getByRole('radio', { name: 'No card' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('explains an empty binder', () => {
    renderWithCards(
      <CoverCardField binder={buildBinder()} onChange={vi.fn()} value={null} />,
    );

    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.getByText(/Place a card in this binder/)).toBeVisible();
  });
});
