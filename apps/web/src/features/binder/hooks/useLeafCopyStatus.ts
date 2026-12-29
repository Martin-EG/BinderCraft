import { useMutationState } from '@tanstack/react-query';

import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { binderKeys } from './binderKeys';

export const useLeafCopyStatus = () => {
  const { binder } = useWorkspaceBinder();
  const statuses = useMutationState({
    filters: { mutationKey: binderKeys.leafCopy(binder.id) },
    select: ({ state }) => state.status,
  });
  const isCopying = statuses.includes('pending');

  return { hasError: !isCopying && statuses.at(-1) === 'error', isCopying };
};
