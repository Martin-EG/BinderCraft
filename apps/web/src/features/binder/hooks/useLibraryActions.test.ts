import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { binderArchive } from '../data/binderArchive';
import { binderRepository } from '../data/binderRepository';
import { useLibraryActions } from './useLibraryActions';

const listNames = async () => (await binderRepository.list()).map(({ name }) => name);

beforeEach(() => localStorage.clear());

describe('useLibraryActions', () => {
  it('duplicates, renames and removes binders', async () => {
    const binder = await binderRepository.save({ ...buildBinder(), revision: 0 });
    const { result } = renderFeatureHook(() => useLibraryActions());

    act(() => result.current.duplicate({ binder, name: 'Zeta' }));
    await waitFor(async () => expect(await listNames()).toEqual(['Test binder', 'Zeta']));

    act(() => result.current.rename({ binder, name: ' Alpha ' }));
    await waitFor(async () => expect(await listNames()).toEqual(['Alpha', 'Zeta']));

    act(() => result.current.remove(binder.id));
    await waitFor(async () => expect(await listNames()).toEqual(['Zeta']));
  });

  it('changes the cover', async () => {
    const binder = await binderRepository.save({ ...buildBinder(), revision: 0 });
    const cover = {
      coverCardId: null,
      coverColor: 'onyx',
      hasCoverTitle: false,
    } as const;
    const { result } = renderFeatureHook(() => useLibraryActions());

    act(() => result.current.changeCover({ binder, cover }));

    await waitFor(async () =>
      expect(await binderRepository.get(binder.id)).toMatchObject(cover),
    );
  });

  it('archives and restores a binder', async () => {
    const binder = buildBinder();
    const { result } = renderFeatureHook(() => useLibraryActions());
    expect(result.current.lastArchived).toBeNull();

    act(() => result.current.setArchived({ binder, isArchived: true }));
    await waitFor(() =>
      expect(result.current.lastArchived).toEqual({ binder, isArchived: true }),
    );
    expect(await binderArchive.listIds()).toEqual([binder.id]);

    act(() => result.current.setArchived({ binder, isArchived: false }));
    await waitFor(async () => expect(await binderArchive.listIds()).toEqual([]));
  });

  it('reports a failed action', async () => {
    const { result } = renderFeatureHook(() => useLibraryActions());

    act(() => result.current.rename({ binder: buildBinder(), name: 'Missing' }));

    await waitFor(() => expect(result.current.error).not.toBeNull());
  });
});
