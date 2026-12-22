import { useMutation, useQueryClient } from '@tanstack/react-query';

import { CardInUseError } from '../data/CardInUseError';
import { deleteCard } from '../data/deleteCard';
import { binderKeys } from './binderKeys';

export const useDeleteCard = () => {
  const queryClient = useQueryClient();
  const { error, isPending, mutate } = useMutation({
    mutationFn: deleteCard,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: binderKeys.cards }),
  });

  return {
    hasError: error !== null,
    isInUse: error instanceof CardInUseError,
    isDeleting: isPending,
    deleteCard: mutate,
  };
};
