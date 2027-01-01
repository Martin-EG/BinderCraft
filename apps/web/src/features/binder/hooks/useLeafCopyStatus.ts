import { useMutationState } from '@tanstack/react-query';

import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { binderKeys } from './binderKeys';

export const useLeafCopyStatus = () => {
  const { binder } = useWorkspaceBinder();
  const statuses = useMutationState({
    filters: { mutationKey: binderKeys.leafCopy(binder.id) },
    select: ({ meta, state }) => ({
      isFaceCopy: meta?.isFaceCopy === true,
      status: state.status,
    }),
  });
  const isCopying = statuses.some(({ status }) => status === 'pending');
  const last = statuses.at(-1);

  return {
    hasError: !isCopying && last?.status === 'error',
    isCopying,
    isFaceCopy: last?.isFaceCopy ?? false,
  };
};
