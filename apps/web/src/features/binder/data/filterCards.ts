import type { Card } from '@bindercraft/domain';

export const filterCards = (cards: readonly Card[], query: string): Card[] => {
  const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return cards.filter(({ collectorNumber, name, setName }) => {
    const searchable = `${name} ${setName} ${collectorNumber}`.toLocaleLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
};
