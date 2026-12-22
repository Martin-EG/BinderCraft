import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveCard } from '../data/saveCard';
import { binderKeys } from './binderKeys';

export const useSaveCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveCard,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: binderKeys.cards }),
  });
};
