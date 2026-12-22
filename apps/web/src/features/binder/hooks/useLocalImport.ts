import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { binderRepository } from '../data/binderRepository';
import { cardRepository } from '../data/cardRepository';
import { importLocalData, listPendingBinders } from '../data/importLocalData';
import { binderKeys } from './binderKeys';

export const useLocalImport = () => {
  const queryClient = useQueryClient();
  const { data: pendingBinders = [] } = useQuery({
    queryKey: binderKeys.localImport,
    queryFn: () => listPendingBinders(window.localStorage),
    retry: false,
  });
  const { isError, isPending, mutate } = useMutation({
    mutationFn: () =>
      importLocalData(window.localStorage, {
        binders: binderRepository,
        cards: cardRepository,
      }),
    networkMode: 'always',
    onSettled: () => queryClient.invalidateQueries(),
  });

  return {
    count: pendingBinders.length,
    hasError: isError,
    importBinders: () => mutate(),
    isImporting: isPending,
  };
};
