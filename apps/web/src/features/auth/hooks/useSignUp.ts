import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import type { Credentials } from '../types/auth';
import { useAuthAction } from './useAuthAction';

export const useSignUp = () =>
  useAuthAction(async (credentials: Credentials) => {
    const signUpResult = await authRepository.signUp(credentials);
    if (signUpResult.isSignedIn) navigateTo('/');
    return signUpResult;
  });
