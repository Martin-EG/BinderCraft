import type { CatalogSet } from '../types/catalog';
import { toSearchText } from './toSearchText';

const WORD_BREAK = /[\s()-]+/;

export const matchesSet = (
  word: string,
  { id, name }: Pick<CatalogSet, 'id' | 'name'>,
): boolean => {
  const wanted = toSearchText(word);
  return toSearchText(`${id} ${name}`)
    .split(WORD_BREAK)
    .some((setWord) => setWord.startsWith(wanted));
};
