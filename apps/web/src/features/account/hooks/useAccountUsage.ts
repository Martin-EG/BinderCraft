import { useQuery } from '@tanstack/react-query';

import { accountRepository } from '../data/accountRepository';

export const useAccountUsage = () =>
  useQuery({
    queryKey: ['account-usage'],
    queryFn: () => accountRepository.getUsage(),
    retry: false,
  });
