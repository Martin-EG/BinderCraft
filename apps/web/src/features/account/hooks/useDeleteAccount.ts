import { navigateTo } from '@features/auth/data/navigateTo';
import { useAuthAction } from '@features/auth/hooks/useAuthAction';

import { deleteAccount } from '../data/deleteAccount';

export const useDeleteAccount = () =>
  useAuthAction(async (password: string) => {
    await deleteAccount(password);
    navigateTo('/login?account=deleted');
  });
