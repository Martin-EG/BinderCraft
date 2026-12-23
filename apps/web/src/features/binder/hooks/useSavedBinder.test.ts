import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { binderRepository } from '../data/binderRepository';
import { useSavedBinder } from './useSavedBinder';

beforeEach(() => localStorage.clear());

describe('useSavedBinder', () => {
  it('reads a binder without opening an editing session', async () => {
    const saved = await binderRepository.save({ ...buildBinder(), revision: 0 });
    const { result } = renderFeatureHook(() => useSavedBinder(saved.id));

    await waitFor(() => expect(result.current.data).toEqual(saved));
  });

  it('distinguishes a missing binder', async () => {
    const { result } = renderFeatureHook(() => useSavedBinder('missing'));

    await waitFor(() => expect(result.current.data).toBeNull());
  });
});
