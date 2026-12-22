import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cardRepository } from '../../data/cardRepository';
import { renderFeature } from '../../testing/renderFeature';
import { AddCardDialog } from './AddCardDialog';

const fill = (name: string, value: string) =>
  userEvent.type(screen.getByRole('textbox', { name }), value);
const save = () => userEvent.click(screen.getByRole('button', { name: 'Save' }));

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('AddCardDialog', () => {
  it('saves the card details and closes', async () => {
    const onClose = vi.fn();
    renderFeature(<AddCardDialog onClose={onClose} />);
    await save();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a card name');

    await fill('Card name', 'Nova');
    await fill('Set (optional)', 'Skies');
    await fill('Number (optional)', '7/80');
    await save();

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect((await cardRepository.list())[0]).toMatchObject({
      name: 'Nova',
      setName: 'Skies',
      collectorNumber: '7/80',
    });
  });

  it('keeps the values when saving fails', async () => {
    vi.spyOn(cardRepository, 'save').mockRejectedValue(new Error('Quota exceeded'));
    const onClose = vi.fn();
    renderFeature(<AddCardDialog onClose={onClose} />);
    await fill('Card name', 'Nova');
    await save();

    expect(await screen.findByRole('alert')).toHaveTextContent('not saved');
    expect(screen.getByRole('textbox', { name: 'Card name' })).toHaveValue('Nova');
    expect(onClose).not.toHaveBeenCalled();
  });
});
