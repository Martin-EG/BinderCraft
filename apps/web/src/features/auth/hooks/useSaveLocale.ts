import { useMutation } from '@tanstack/react-query';

import { authRepository } from '../data/authRepository';

export const useSaveLocale = () => {
  const { mutate } = useMutation({
    mutationFn: authRepository.saveLocale,
    networkMode: 'always',
    // Saves in order, so the last choice is the one that stays.
    scope: { id: 'account-locale' },
  });

  return mutate;
};
