import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { CardInUseError } from '@features/cards/data/CardInUseError';
import { cardRepository } from '@features/cards/data/cardRepository';
import { photoCard } from '@features/cards/testing/photoCard';
import { renderFeature } from '@features/common/testing/renderFeature';

import { DeleteCard } from './DeleteCard';

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

it('asks first, explains a used card and then deletes', async () => {
  const remove = vi
    .spyOn(cardRepository, 'remove')
    .mockRejectedValueOnce(new CardInUseError());
  const onDeleted = vi.fn();
  renderFeature(<DeleteCard card={photoCard} onDeleted={onDeleted} />);
  await click('Delete card');
  await click('Cancel');
  expect(remove).not.toHaveBeenCalled();

  await click('Delete card');
  await click('Delete');
  expect(await screen.findByRole('alert')).toHaveTextContent('in a binder');
  expect(onDeleted).not.toHaveBeenCalled();

  await click('Delete card');
  await click('Delete');
  await waitFor(() => expect(onDeleted).toHaveBeenCalledOnce());
});
