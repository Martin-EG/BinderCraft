import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { binderRepository } from '../data/binderRepository';
import { renderFeatureHook } from '../testing/renderFeature';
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

  it('reports a failed action', async () => {
    const { result } = renderFeatureHook(() => useLibraryActions());

    act(() => result.current.rename({ binder: buildBinder(), name: 'Missing' }));

    await waitFor(() => expect(result.current.hasError).toBe(true));
  });
});
