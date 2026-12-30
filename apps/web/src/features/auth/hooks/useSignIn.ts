import { use } from 'react';

import { LocaleContext } from '@i18n/localeContext';

import { authRepository } from '../data/authRepository';
import { getSafePath } from '../data/getSafePath';
import { navigateTo } from '../data/navigateTo';
import type { Credentials } from '../types/auth';
import { useAuthAction } from './useAuthAction';

export const useSignIn = (nextPath?: string) => {
  const { locale } = use(LocaleContext);

  return useAuthAction(async (credentials: Credentials) => {
    await authRepository.signIn(credentials);
    // Leaving the page would cancel the save, and a failed save must not stop the sign-in.
    await authRepository.saveMissingLocale(locale).catch(() => null);
    navigateTo(getSafePath(nextPath));
  });
};
