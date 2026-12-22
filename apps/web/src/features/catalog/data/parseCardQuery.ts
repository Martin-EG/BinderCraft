import type { CardQuery } from '../types/catalog';

// Prefixes stay short so that names such as Porygon2 are not read as numbers.
const NUMBER_PATTERN = /^#?([a-z]{0,4}\d+[a-z]?)(?:\/[a-z]*(\d+))?$/i;

export const parseCardQuery = (query: string): CardQuery => {
  const words = query.trim().split(/\s+/);
  const match = words
    .map((word) => NUMBER_PATTERN.exec(word))
    .findLast((result) => result !== null);
  const [numberWord, number, total] = match ?? [];

  return {
    name: words.filter((word) => word !== numberWord).join(' '),
    number: number ?? null,
    total: total ? Number(total) : null,
  };
};
