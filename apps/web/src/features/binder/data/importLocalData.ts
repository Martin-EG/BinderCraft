import type { Binder, BinderLeaf, PageFace } from '@bindercraft/domain';
import { duplicateBinder } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';

import type { BinderRepository, CardRepository } from '../types/repository';
import { createLocalBinderRepository } from './createLocalBinderRepository';
import { createLocalCardRepository } from './createLocalCardRepository';
import type { ImportHistory } from './importHistory';
import { readImportHistory, recordImport } from './importHistory';
import { sampleCards } from './sampleCards';

interface ImportTarget {
  readonly binders: BinderRepository;
  readonly cards: Pick<CardRepository, 'save'>;
}

export const listPendingBinders = async (storage: Storage): Promise<Binder[]> => {
  const history = readImportHistory(storage);
  const binders = await createLocalBinderRepository(() => storage).list();
  return binders.filter(({ id }) => !(id in history));
};

const replaceCardIds = (binder: Binder, cardIds: ImportHistory): Binder => {
  const replaceInFace = (face: PageFace): PageFace => ({
    ...face,
    placements: face.placements.map((placement) => ({
      ...placement,
      cardId: cardIds[placement.cardId] ?? placement.cardId,
    })),
  });
  const replaceInLeaf = ({ back, front, id }: BinderLeaf): BinderLeaf => ({
    id,
    front: replaceInFace(front),
    back: replaceInFace(back),
  });
  return { ...binder, leaves: binder.leaves.map(replaceInLeaf) };
};

export const importLocalData = async (
  storage: Storage,
  { binders, cards }: ImportTarget,
): Promise<void> => {
  const sampleIds = sampleCards.map(({ id }) => id);
  const localCards = await createLocalCardRepository(() => storage).list();
  const history = readImportHistory(storage);
  const pendingCards = localCards.filter(
    ({ id }) => !sampleIds.includes(id) && !(id in history),
  );
  for (const card of pendingCards.toReversed()) {
    const { id } = await cards.save({ ...card, id: createId() });
    recordImport(storage, card.id, id);
  }

  for (const binder of await listPendingBinders(storage)) {
    const copy = duplicateBinder(binder, binder.name, createId);
    const { id } = await binders.save(replaceCardIds(copy, readImportHistory(storage)));
    recordImport(storage, binder.id, id);
  }
};
