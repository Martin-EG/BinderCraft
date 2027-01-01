import { useQuery } from '@tanstack/react-query';

import { moderationRepository } from '../data/moderationRepository';
import { moderationKeys } from './moderationKeys';

export const useIsAdmin = () =>
  useQuery({
    queryKey: moderationKeys.access,
    queryFn: () => moderationRepository.isAdmin(),
    retry: false,
    staleTime: Infinity,
  });
