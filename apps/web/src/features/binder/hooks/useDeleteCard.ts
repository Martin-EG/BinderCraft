import { useMutation, useQueryClient } from '@tanstack/react-query';

import { CardInUseError } from '@features/cards/data/CardInUseError';
import { cardKeys } from '@features/cards/hooks/cardKeys';

import { deleteCard } from '../data/deleteCard';

export const useDeleteCard = () => {
  const queryClient = useQueryClient();
  const { error, isPending, mutate } = useMutation({
    mutationFn: deleteCard,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cardKeys.all }),
  });

  return {
    hasError: error !== null,
    isInUse: error instanceof CardInUseError,
    isDeleting: isPending,
    deleteCard: mutate,
  };
};
