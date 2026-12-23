import type { Card } from '@bindercraft/domain';

export interface CardRepository {
  readonly list: () => Promise<Card[]>;
  readonly remove: (id: string) => Promise<void>;
  readonly save: (card: Card) => Promise<Card>;
  readonly update: (card: Card) => Promise<Card>;
}
