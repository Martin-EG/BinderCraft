import type { PromptArea } from '../types/artPrompt';

const overlaps = (
  [firstStart, firstEnd]: readonly [number, number],
  [secondStart, secondEnd]: readonly [number, number],
): boolean => Math.min(firstEnd, secondEnd) > Math.max(firstStart, secondStart);

export const describeCardEdges = (
  card: PromptArea,
  inserts: readonly PromptArea[],
): readonly string[] => {
  // A neighbor is closer than half a card. Farther pockets do not touch the edge.
  const reach = (card.right - card.left) / 2;
  const isNear = (distance: number) => Math.abs(distance) < reach;
  const isBeside = ({ bottom, top }: PromptArea) =>
    overlaps([top, bottom], [card.top, card.bottom]);
  const isStacked = ({ left, right }: PromptArea) =>
    overlaps([left, right], [card.left, card.right]);
  const edges = {
    top: inserts.find((area) => isStacked(area) && isNear(card.top - area.bottom)),
    right: inserts.find((area) => isBeside(area) && isNear(area.left - card.right)),
    bottom: inserts.find((area) => isStacked(area) && isNear(area.top - card.bottom)),
    left: inserts.find((area) => isBeside(area) && isNear(card.left - area.right)),
  };

  return Object.entries(edges).flatMap(([edge, area]) =>
    area ? [`${edge} edge of the card: continues into pocket ${area.pocket}`] : [],
  );
};
