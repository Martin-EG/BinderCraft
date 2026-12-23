import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { invitationRepository } from '../data/invitationRepository';
import { invitationKeys } from './invitationKeys';

export const useInvitations = () => {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: invitationKeys.list });

  const { data: invitations = null, isError } = useQuery({
    queryKey: invitationKeys.list,
    queryFn: () => invitationRepository.list(),
    retry: false,
  });
  const creation = useMutation({
    mutationFn: () => invitationRepository.create(),
    onSuccess: refresh,
  });
  const removal = useMutation({
    mutationFn: (code: string) => invitationRepository.remove(code),
    onSuccess: refresh,
  });

  return {
    create: () => creation.mutate(),
    hasActionError: creation.isError || removal.isError,
    hasLoadError: isError,
    invitations,
    isPending: creation.isPending || removal.isPending,
    remove: (code: string) => removal.mutate(code),
  };
};
