import { useQuery } from '@tanstack/react-query';

import { invitationRepository } from '../data/invitationRepository';
import { invitationKeys } from './invitationKeys';

export const useCanInvite = () =>
  useQuery({
    queryKey: invitationKeys.access,
    queryFn: () => invitationRepository.canInvite(),
    retry: false,
    staleTime: Infinity,
  });
