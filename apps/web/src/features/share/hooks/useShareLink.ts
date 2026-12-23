import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createShareUrl } from '../data/createShareUrl';
import { shareRepository } from '../data/shareRepository';
import type { ShareStatus } from '../types/share';
import { shareKeys } from './shareKeys';

export const useShareLink = (binderId: string) => {
  const queryClient = useQueryClient();
  const queryKey = shareKeys.status(binderId);
  const setStatus = (status: ShareStatus) => queryClient.setQueryData(queryKey, status);

  const { data: status = null, isError } = useQuery({
    queryKey,
    queryFn: () => shareRepository.getStatus(binderId),
    gcTime: 0,
    retry: false,
  });
  const creation = useMutation({
    mutationFn: () => shareRepository.createToken(binderId),
    onSuccess: () => setStatus('on'),
  });
  const activation = useMutation({
    mutationFn: (isActive: boolean) => shareRepository.setActive(binderId, isActive),
    onSuccess: (_, isActive) => setStatus(isActive ? 'on' : 'off'),
  });

  return {
    createLink: () => creation.mutate(),
    hasActionError: creation.isError || activation.isError,
    hasLoadError: isError,
    isPending: creation.isPending || activation.isPending,
    setActive: (isActive: boolean) => activation.mutate(isActive),
    status,
    url: creation.data ? createShareUrl(creation.data, window.location.origin) : null,
  };
};
