import type { CatalogSet } from '../types/catalog';
import { matchesSet } from './matchesSet';

const NAME_IN_BRACKETS = /\(.*?\)/g;

// The catalog compares the whole text with the card name, so it gets only one word.
export const pickCatalogName = (name: string, sets: readonly CatalogSet[]): string => {
  const words = name.split(/\s+/);
  // Trainer kits carry the name of a card in brackets, such as "XY trainer Kit (Suicune)".
  const setNames = sets.map((set) => ({
    ...set,
    name: set.name.replace(NAME_IN_BRACKETS, ''),
  }));
  const cardWords = words.filter(
    (word) => !setNames.some((set) => matchesSet(word, set)),
  );
  const [longest] = cardWords.toSorted((first, second) => second.length - first.length);
  return longest ?? words[0] ?? name;
};
