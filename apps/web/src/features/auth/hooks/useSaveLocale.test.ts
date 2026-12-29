import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { authRepository } from '../data/authRepository';
import { useSaveLocale } from './useSaveLocale';

afterEach(() => vi.restoreAllMocks());

describe('useSaveLocale', () => {
  it('saves quick changes in the order they were made', async () => {
    const saved: string[] = [];
    const firstSave = Promise.withResolvers<null>();
    vi.spyOn(authRepository, 'saveLocale').mockImplementation(async (locale) => {
      if (locale === 'es') await firstSave.promise;
      saved.push(locale);
    });
    const { result } = renderFeatureHook(() => useSaveLocale());
    act(() => {
      result.current('es');
      result.current('en');
    });
    await act(async () => firstSave.resolve(null));

    await waitFor(() => expect(saved).toEqual(['es', 'en']));
  });

  it('saves the next change after a failure', async () => {
    const saveLocale = vi
      .spyOn(authRepository, 'saveLocale')
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValue();
    const { result } = renderFeatureHook(() => useSaveLocale());
    act(() => result.current('es'));
    await waitFor(() => expect(saveLocale).toHaveBeenCalledOnce());
    act(() => result.current('en'));

    await waitFor(() => expect(saveLocale).toHaveBeenCalledTimes(2));
    expect(saveLocale.mock.lastCall?.[0]).toBe('en');
  });
});
