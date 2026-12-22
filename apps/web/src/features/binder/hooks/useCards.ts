import { useQuery } from '@tanstack/react-query';

import { cardRepository } from '../data/cardRepository';
import { binderKeys } from './binderKeys';

export const useCards = () =>
  useQuery({ queryKey: binderKeys.cards, queryFn: cardRepository.list });
