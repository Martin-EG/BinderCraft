import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Card } from '@bindercraft/domain';

import { cardRepository } from '../data/cardRepository';
import { createId } from '../data/createId';
import { binderKeys } from './binderKeys';

export const useAddCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: Omit<Card, 'id'>) =>
      cardRepository.save({ ...values, id: createId() }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: binderKeys.cards }),
  });
};
