import { describe, expect, it } from 'vitest';

import type { PromptArea } from '../types/artPrompt';
import { describeCardEdges } from './describeCardEdges';

const createArea = (pocket: number, column: number, row: number): PromptArea => ({
  pocket,
  left: column * 110,
  right: column * 110 + 100,
  top: row * 150,
  bottom: row * 150 + 140,
});

describe('describeCardEdges', () => {
  it('names the pocket at each edge', () => {
    const page = [0, 1, 2].flatMap((row) =>
      [0, 1, 2].map((column) => createArea(row * 3 + column + 1, column, row)),
    );
    const card = createArea(5, 1, 1);

    expect(
      describeCardEdges(
        card,
        page.filter(({ pocket }) => pocket !== 5),
      ),
    ).toEqual([
      'top edge of the card: continues into pocket 2',
      'right edge of the card: continues into pocket 6',
      'bottom edge of the card: continues into pocket 8',
      'left edge of the card: continues into pocket 4',
    ]);
  });

  it('ignores pockets that do not touch the card', () => {
    const farAndDiagonal = [createArea(3, 2, 0), createArea(5, 1, 1)];

    expect(describeCardEdges(createArea(1, 0, 0), farAndDiagonal)).toEqual([]);
  });
});
