import { createId } from '@bindercraft/shared/identity';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';
import { useCards } from '@features/cards/hooks/useCards';
import { isSameCatalogCard } from '@features/catalog/data/isSameCatalogCard';
import type { CatalogPrinting } from '@features/catalog/types/catalog';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';

export const useCatalogPick = () => {
  const { data: cards = [] } = useCards();
  const { cards: pickedCards, add } = usePickedCardStore();
  const findCard = useCardLookup();
  const { clear, select, selectedCardId } = usePlacementSelection();
  const selectedCatalog = selectedCardId ? findCard(selectedCardId)?.catalog : undefined;

  const pick = (printing: CatalogPrinting) => {
    const known = [...pickedCards, ...cards].find(({ catalog }) =>
      isSameCatalogCard(catalog, printing.catalog),
    );
    const card = known ?? { ...printing, id: createId() };
    if (!known) add(card);
    select({ kind: 'card', cardId: card.id });
  };

  return {
    clear,
    isPicked: ({ catalog }: CatalogPrinting) =>
      isSameCatalogCard(selectedCatalog, catalog),
    pick,
  };
};
