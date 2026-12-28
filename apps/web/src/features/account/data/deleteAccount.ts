import { authRepository } from '@features/auth/data/authRepository';
import { artworkStorage } from '@features/images/data/artworkStorage';

import { accountRepository } from './accountRepository';

export const deleteAccount = async (password: string): Promise<void> => {
  const email = await accountRepository.getEmail();
  if (!email) throw new Error('Authentication required');
  await authRepository.signIn({ email, password });

  // Files go first, because nobody could remove them after the account is gone.
  await artworkStorage.removeAll();
  await accountRepository.remove();
  await authRepository.signOut().catch(() => undefined);
};
