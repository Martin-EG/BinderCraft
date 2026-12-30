import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import type { Credentials } from '../types/auth';
import { useAuthAction } from './useAuthAction';

export const useUpdatePassword = () =>
  useAuthAction(async (credentials: Credentials) => {
    await authRepository.updatePassword(credentials);
    navigateTo('/binders');
  });
