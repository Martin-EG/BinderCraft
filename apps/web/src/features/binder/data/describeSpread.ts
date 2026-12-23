import type { Spread } from '@bindercraft/domain';
import { messages } from '@i18n/messages';

export const describeSpread = (
  { left, right }: Spread,
  number: number,
  hasArtwork: boolean,
): string => {
  const cardCount = (left?.placements.length ?? 0) + (right?.placements.length ?? 0);
  return messages.workspace.goToSpread(number, cardCount, hasArtwork);
};
