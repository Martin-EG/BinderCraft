import type { Card } from '@bindercraft/domain';

export interface CardCollection {
  readonly cards: readonly Card[] | undefined;
  readonly cardsById: ReadonlyMap<string, Card>;
  readonly isError: boolean;
  readonly isLoadingPhotos: boolean;
  readonly isPending: boolean;
  readonly isSuccess: boolean;
  readonly photoUrls: Readonly<Record<string, string>>;
  readonly requestCards: () => void;
}
