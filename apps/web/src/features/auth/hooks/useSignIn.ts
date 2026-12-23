import { authRepository } from '../data/authRepository';
import { getSafePath } from '../data/getSafePath';
import { navigateTo } from '../data/navigateTo';
import type { Credentials } from '../types/auth';
import { useAuthAction } from './useAuthAction';

export const useSignIn = (nextPath?: string) =>
  useAuthAction(async (credentials: Credentials) => {
    await authRepository.signIn(credentials);
    navigateTo(getSafePath(nextPath));
  });
