import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cardKeys } from '@features/cards/hooks/cardKeys';

import { saveCard } from '../data/saveCard';

export const useSaveCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveCard,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cardKeys.all }),
  });
};
