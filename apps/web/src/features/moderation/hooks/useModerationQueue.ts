import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { moderationRepository } from '../data/moderationRepository';
import type { BinderDecision } from '../types/moderation';
import { moderationKeys } from './moderationKeys';

export const useModerationQueue = () => {
  const queryClient = useQueryClient();
  const { data: queue = null, isError } = useQuery({
    queryKey: moderationKeys.queue,
    queryFn: () => moderationRepository.readQueue(),
    retry: false,
  });
  const decision = useMutation({
    mutationFn: (request: BinderDecision) => moderationRepository.decide(request),
    onSettled: () => queryClient.invalidateQueries({ queryKey: moderationKeys.queue }),
  });

  return {
    decide: (request: BinderDecision) => decision.mutate(request),
    hasActionError: decision.isError,
    hasLoadError: isError,
    isPending: decision.isPending,
    queue,
    savedAt: decision.isSuccess ? decision.submittedAt : null,
  };
};
