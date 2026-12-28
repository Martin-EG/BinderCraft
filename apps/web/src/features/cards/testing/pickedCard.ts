import type { Binder, Card } from '@bindercraft/domain';
import { applyBinderCommand } from '@bindercraft/domain';
import { buildBinder, testTemplate } from '@bindercraft/domain/testing';
import { catalogPrinting } from '@features/catalog/testing/catalogFixture';

export const pickedCard: Card = { ...catalogPrinting, id: 'picked' };

export const imagelessCard: Card = {
  ...pickedCard,
  id: 'imageless',
  catalog: { ...catalogPrinting.catalog, imageUrl: null, language: 'es' },
};

export const buildPickedBinder = (): Binder => {
  const binder = buildBinder();
  const [leaf] = binder.leaves;
  if (!leaf) throw new Error('Expected a leaf');
  return applyBinderCommand(binder, testTemplate, {
    type: 'placeCard',
    address: { faceId: leaf.front.id, position: { row: 0, column: 0 } },
    cardId: pickedCard.id,
    placementId: 'placement',
    replace: false,
  });
};
