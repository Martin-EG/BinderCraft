import type { Spread } from '@bindercraft/domain';
import type { Messages } from '@i18n/types/messages';

export const describeSpread = (
  messages: Messages,
  { left, right }: Spread,
  number: number,
  hasArtwork: boolean,
): string => {
  const cardCount = (left?.placements.length ?? 0) + (right?.placements.length ?? 0);
  return messages.workspace.goToSpread(number, cardCount, hasArtwork);
};
