import { createId } from '@bindercraft/shared/identity';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';
import { useCards } from '@features/cards/hooks/useCards';
import { isSameCatalogCard } from '@features/catalog/data/isSameCatalogCard';
import type { CatalogPrinting } from '@features/catalog/types/catalog';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';

import { useCardPick } from './useCardPick';

export const useCatalogPick = () => {
  const { data: cards = [] } = useCards();
  const { cards: pickedCards, add } = usePickedCardStore();
  const findCard = useCardLookup();
  const pickCard = useCardPick();
  const { clear, select, selectedCardId } = usePlacementSelection();
  const selectedCatalog = selectedCardId ? findCard(selectedCardId)?.catalog : undefined;

  const getCardId = (printing: CatalogPrinting): string => {
    const known = [...pickedCards, ...cards].find(({ catalog }) =>
      isSameCatalogCard(catalog, printing.catalog),
    );
    const card = known ?? { ...printing, id: createId() };
    if (!known) add(card);
    return card.id;
  };

  return {
    clear,
    isPicked: ({ catalog }: CatalogPrinting) =>
      isSameCatalogCard(selectedCatalog, catalog),
    pick: (printing: CatalogPrinting) => pickCard(getCardId(printing)),
    select: (printing: CatalogPrinting) =>
      select({ kind: 'card', cardId: getCardId(printing) }),
  };
};
