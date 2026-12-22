import type { Binder, Card } from '@bindercraft/domain';

export interface BinderRepository {
  readonly list: () => Promise<Binder[]>;
  readonly get: (id: string) => Promise<Binder | null>;
  readonly save: (binder: Binder) => Promise<Binder>;
  readonly remove: (id: string) => Promise<void>;
}

export interface BinderArchive {
  readonly listIds: () => Promise<string[]>;
  readonly setArchived: (id: string, isArchived: boolean) => Promise<void>;
}

export interface CardRepository {
  readonly list: () => Promise<Card[]>;
  readonly remove: (id: string) => Promise<void>;
  readonly save: (card: Card) => Promise<Card>;
  readonly update: (card: Card) => Promise<Card>;
}
