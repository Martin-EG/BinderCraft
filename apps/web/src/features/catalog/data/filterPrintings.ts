import type { CatalogPrinting } from '../types/catalog';
import { matchesSet } from './matchesSet';
import { toSearchText } from './toSearchText';

export const filterPrintings = (
  printings: readonly CatalogPrinting[],
  name: string,
): CatalogPrinting[] => {
  const wanted = toSearchText(name);
  const words = wanted.split(/\s+/);
  // The catalog already compared a single word with the card names.
  if (words.length === 1) return [...printings];

  const named = printings.filter((printing) =>
    toSearchText(printing.name).includes(wanted),
  );
  if (named.length > 0) return named;
  return printings.filter((printing) => {
    const cardName = toSearchText(printing.name);
    const set = { id: printing.catalog.cardId, name: printing.setName };
    return words.every((word) => cardName.includes(word) || matchesSet(word, set));
  });
};
