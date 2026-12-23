import { beforeEach, describe, expect, it } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { binderRepository } from '../data/binderRepository';
import { useCreateBinder } from './useCreateBinder';

beforeEach(() => localStorage.clear());

describe('useCreateBinder', () => {
  it('persists a binder from the chosen template', async () => {
    const { result } = renderFeatureHook(() => useCreateBinder());
    const binder = await result.current.mutateAsync({
      name: 'Favorites',
      templateKey: 'compact-6',
      coverColor: 'forest',
    });

    expect(await binderRepository.get(binder.id)).toMatchObject({
      name: 'Favorites',
      templateKey: 'compact-6',
      coverColor: 'forest',
      revision: 1,
    });
  });
});
