import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { binderRepository } from '../data/binderRepository';
import { useAutosave } from './useAutosave';

const placeCard = (column: number) =>
  act(() =>
    useWorkspaceStore.getState().execute({
      type: 'placeCard',
      address: { faceId: 'leaf-0-front', position: { row: 0, column } },
      cardId: 'card',
      placementId: `placement-${column}`,
      replace: false,
    }),
  );
const getStatus = () => useWorkspaceStore.getState().saveStatus;

beforeEach(async () => {
  localStorage.clear();
  useWorkspaceStore.getState().close();
  useWorkspaceStore
    .getState()
    .open(await binderRepository.save({ ...buildBinder(), revision: 0 }));
});

afterEach(() => vi.restoreAllMocks());

describe('useAutosave', () => {
  it('saves consecutive edits with advancing revisions', async () => {
    renderHook(() => useAutosave());
    placeCard(0);
    placeCard(1);

    await waitFor(async () => {
      const saved = await binderRepository.get('binder');
      expect(saved?.leaves[0]?.front.placements).toHaveLength(2);
    });
    await waitFor(() => expect(getStatus()).toBe('saved'));
  });

  it('does not write an unchanged binder', async () => {
    renderHook(() => useAutosave());

    expect((await binderRepository.get('binder'))?.revision).toBe(1);
  });

  it('attempts a failed version once and retries on the next edit', async () => {
    const save = vi
      .spyOn(binderRepository, 'save')
      .mockRejectedValueOnce(new Error('Quota exceeded'));
    renderHook(() => useAutosave());

    placeCard(0);
    await waitFor(() => expect(getStatus()).toBe('error'));
    expect(save).toHaveBeenCalledTimes(1);

    placeCard(1);
    await waitFor(() => expect(getStatus()).toBe('saved'));
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('stops saving after a revision conflict', async () => {
    const stored = await binderRepository.get('binder');
    if (stored) await binderRepository.save({ ...stored, name: 'Other tab' });
    renderHook(() => useAutosave());

    placeCard(0);
    await waitFor(() => expect(getStatus()).toBe('conflict'));
    placeCard(1);

    expect(await binderRepository.get('binder')).toMatchObject({
      name: 'Other tab',
      revision: 2,
    });
  });
});
