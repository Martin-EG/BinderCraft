import { act, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { LocaleProvider } from '@i18n/LocaleProvider';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { useSignIn } from './useSignIn';

vi.mock('../data/navigateTo', () => ({ navigateTo: vi.fn() }));

const credentials = { email: 'collector@example.com', password: 'long-password' };

beforeEach(() => {
  vi.spyOn(authRepository, 'saveMissingLocale').mockResolvedValue();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(navigateTo).mockClear();
});

describe('useSignIn', () => {
  it('continues to the requested page', async () => {
    vi.spyOn(authRepository, 'signIn').mockResolvedValue();
    const { result } = renderFeatureHook(() => useSignIn('/binders/1'));
    act(() => result.current.run(credentials));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/binders/1'));
    expect(authRepository.signIn).toHaveBeenCalledExactlyOnceWith(credentials);
  });

  it('saves the language of the page before it leaves', async () => {
    const save = Promise.withResolvers<null>();
    vi.spyOn(authRepository, 'signIn').mockResolvedValue();
    vi.mocked(authRepository.saveMissingLocale).mockImplementation(async () => {
      await save.promise;
    });
    const { result } = renderFeatureHook(
      () => useSignIn(),
      ({ children }) => createElement(LocaleProvider, { initialLocale: 'es', children }),
    );
    act(() => result.current.run(credentials));

    await waitFor(() =>
      expect(authRepository.saveMissingLocale).toHaveBeenCalledExactlyOnceWith('es'),
    );
    expect(navigateTo).not.toHaveBeenCalled();
    await act(async () => save.resolve(null));
    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/binders'));
  });

  it('signs in when the language cannot be saved', async () => {
    vi.spyOn(authRepository, 'signIn').mockResolvedValue();
    vi.mocked(authRepository.saveMissingLocale).mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useSignIn());
    act(() => result.current.run(credentials));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/binders'));
    expect(result.current.errorCode).toBeNull();
  });

  it('ignores an unsafe destination', async () => {
    vi.spyOn(authRepository, 'signIn').mockResolvedValue();
    const { result } = renderFeatureHook(() => useSignIn('//evil.test'));
    act(() => result.current.run(credentials));

    await waitFor(() => expect(navigateTo).toHaveBeenCalledExactlyOnceWith('/binders'));
  });

  it('reports a failure without leaving the page', async () => {
    vi.spyOn(authRepository, 'signIn').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useSignIn('/binders/1'));
    act(() => result.current.run(credentials));

    await waitFor(() => expect(result.current.errorCode).toBe('unknown'));
    expect(authRepository.saveMissingLocale).not.toHaveBeenCalled();
    expect(navigateTo).not.toHaveBeenCalled();
  });
});
