import type { PromptArea, PromptLayout } from '../types/artPrompt';

// Rounding can move an edge by a pixel, so close starts count as one.
const getSteps = (starts: readonly number[], size: number): readonly number[] =>
  starts
    .toSorted((first, second) => first - second)
    .flatMap((start, index, sorted) => {
      const previous = sorted[index - 1];
      if (previous === undefined) return [start];
      const count = Math.round((start - previous) / size);
      return Array.from(
        { length: count },
        (_, step) => previous + ((start - previous) * (step + 1)) / count,
      );
    });

export const drawPromptMap = (
  { cards, inserts }: Pick<PromptLayout, 'cards' | 'inserts'>,
  cardPocket: number | null,
): string => {
  const areas = [...cards, ...inserts];
  const [sample] = areas;
  if (!sample) return '';
  const width = sample.right - sample.left;
  const height = sample.bottom - sample.top;
  const rows = getSteps(
    areas.map(({ top }) => top),
    height,
  );
  const columns = getSteps(
    areas.map(({ left }) => left),
    width,
  );

  const drawCell = (row: number, column: number): string => {
    const isHere = ({ left, top }: PromptArea) =>
      Math.abs(left - column) < width / 2 && Math.abs(top - row) < height / 2;
    const card = cards.find(isHere);
    if (card) return card.pocket === cardPocket ? '[THE CARD]' : '[another card]';
    const insert = inserts.find(isHere);
    return insert ? `[${insert.pocket}]` : '[not used]';
  };

  return rows
    .map((row) => columns.map((column) => drawCell(row, column)).join(' '))
    .join('\n');
};
