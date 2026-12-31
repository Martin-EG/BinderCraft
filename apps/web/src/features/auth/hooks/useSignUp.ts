import { use } from 'react';

import { LocaleContext } from '@i18n/localeContext';

import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import type { Credentials } from '../types/auth';
import { useAuthAction } from './useAuthAction';

export const useSignUp = () => {
  const { locale } = use(LocaleContext);

  return useAuthAction(async (credentials: Credentials) => {
    const signUpResult = await authRepository.signUp({ ...credentials, locale });
    if (signUpResult.isSignedIn) navigateTo('/binders');
    return signUpResult;
  });
};
