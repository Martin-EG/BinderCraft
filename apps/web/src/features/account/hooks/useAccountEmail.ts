import { useQuery } from '@tanstack/react-query';

import { accountRepository } from '../data/accountRepository';

export const useAccountEmail = (): string | null => {
  const { data = null } = useQuery({
    queryKey: ['account-email'],
    queryFn: () => accountRepository.getEmail(),
    retry: false,
  });
  return data;
};
