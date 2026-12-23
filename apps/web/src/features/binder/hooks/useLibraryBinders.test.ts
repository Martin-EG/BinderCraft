import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { binderArchive } from '../data/binderArchive';
import { binderRepository } from '../data/binderRepository';
import { useLibraryBinders } from './useLibraryBinders';

beforeEach(async () => {
  localStorage.clear();
  await binderRepository.save({ ...buildBinder(), id: 'kept', revision: 0 });
  await binderRepository.save({ ...buildBinder(), id: 'stored', revision: 0 });
  await binderArchive.setArchived('stored', true);
});
afterEach(() => vi.restoreAllMocks());

describe('useLibraryBinders', () => {
  it('separates archived binders once both lists are known', async () => {
    const { result } = renderFeatureHook(() => useLibraryBinders());
    expect(result.current).toMatchObject({ active: [], archived: [], isLoading: true });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.active.map(({ id }) => id)).toEqual(['kept']);
    expect(result.current.archived.map(({ id }) => id)).toEqual(['stored']);
  });

  it('keeps every binder available when the archive cannot be read', async () => {
    vi.spyOn(binderArchive, 'listIds').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useLibraryBinders());

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.active).toHaveLength(2);
    expect(result.current.hasArchiveError).toBe(true);
  });
});
