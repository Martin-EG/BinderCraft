import type { CatalogLanguage } from '@bindercraft/domain';

import type {
  CardQuery,
  CatalogCard,
  CatalogPrinting,
  CatalogSet,
} from '../types/catalog';
import { normalizeCardNumber } from './normalizeCardNumber';

export const toCatalogPrintings = (
  cards: readonly CatalogCard[],
  sets: readonly CatalogSet[],
  { number, total }: Pick<CardQuery, 'number' | 'total'>,
  language: CatalogLanguage,
): CatalogPrinting[] => {
  const wanted = number && normalizeCardNumber(number);

  return sets
    .filter(({ cardTotal }) => total === null || cardTotal === total)
    .flatMap(({ cardTotal, id, name }) =>
      cards
        .filter(
          (card) =>
            card.setId === id && (!wanted || normalizeCardNumber(card.number) === wanted),
        )
        .map((card) => ({
          catalog: {
            cardId: card.id,
            imageUrl: card.imageUrl,
            language,
            provider: 'tcgdex',
          },
          collectorNumber:
            cardTotal > 0 && /^\d+$/.test(card.number)
              ? `${card.number}/${cardTotal}`
              : card.number,
          name: card.name,
          setName: name,
        })),
    );
};
