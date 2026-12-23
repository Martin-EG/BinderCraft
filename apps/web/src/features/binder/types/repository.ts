import type { Binder } from '@bindercraft/domain';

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
