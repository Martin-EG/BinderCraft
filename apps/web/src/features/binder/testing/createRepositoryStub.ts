import { vi } from 'vitest';

import type { Binder } from '@bindercraft/domain';

import type { BinderRepository } from '../types/repository';

export const createRepositoryStub = (
  overrides: Partial<BinderRepository> = {},
): BinderRepository => ({
  list: vi.fn(async () => []),
  get: vi.fn(async () => null),
  save: vi.fn(async (binder: Binder) => ({ ...binder, revision: binder.revision + 1 })),
  remove: vi.fn(async () => undefined),
  ...overrides,
});
