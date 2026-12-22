import { beforeEach, expect, it, vi } from 'vitest';

import { createRepositoryStub } from '../testing/createRepositoryStub';
import { buildPickedBinder, pickedCard } from '../testing/pickedCard';
import { usePickedCardStore } from './pickedCardStore';
import { withPickedCards } from './withPickedCards';

beforeEach(() => usePickedCardStore.setState({ cards: [pickedCard], savedIds: [] }));

it('stores cards before the binder that uses them', async () => {
  const binders = createRepositoryStub();
  const save = vi.fn(async () => pickedCard).mockRejectedValueOnce(new Error('Offline'));
  const repository = withPickedCards(binders, { save });
  const binder = buildPickedBinder();

  await expect(repository.save(binder)).rejects.toThrow('Offline');
  expect(binders.save).not.toHaveBeenCalled();
  expect(await repository.save(binder)).toMatchObject({ revision: binder.revision + 1 });
});
