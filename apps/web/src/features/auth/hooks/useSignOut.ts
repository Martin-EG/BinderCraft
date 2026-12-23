import { authRepository } from '../data/authRepository';
import { navigateTo } from '../data/navigateTo';
import { useAuthAction } from './useAuthAction';

export const useSignOut = () =>
  useAuthAction(async () => {
    await authRepository.signOut();
    navigateTo('/login');
  });
