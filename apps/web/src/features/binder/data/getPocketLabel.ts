import type { Messages } from '@i18n/types/messages';

interface LabelledPocket {
  readonly cardName: string | null;
  readonly hasArtwork: boolean;
  readonly number: number;
}

export const getPocketLabel = (
  messages: Messages,
  { cardName, hasArtwork, number }: LabelledPocket,
): string => {
  if (cardName !== null) return messages.workspace.pocketFilled(number, cardName);
  return hasArtwork
    ? messages.workspace.pocketArtwork(number)
    : messages.workspace.pocketEmpty(number);
};
