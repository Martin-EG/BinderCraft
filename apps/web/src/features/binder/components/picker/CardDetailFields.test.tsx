import { fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { CardDetailFields } from './CardDetailFields';

it('changes one detail and shows the name error', () => {
  const onChange = vi.fn();
  const details = { collectorNumber: '1', game: 'Pokémon', name: '', setName: 'Set' };
  renderWithDesign(
    <CardDetailFields details={details} nameError="Enter a name" onChange={onChange} />,
  );
  expect(screen.getByRole('textbox', { name: 'Card name' })).toBeInvalid();
  fireEvent.change(screen.getByRole('textbox', { name: 'Game (optional)' }), {
    target: { value: 'Magic' },
  });

  expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...details, game: 'Magic' });
});
