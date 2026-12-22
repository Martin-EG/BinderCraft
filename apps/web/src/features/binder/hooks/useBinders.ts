import { useQuery } from '@tanstack/react-query';

import { binderRepository } from '../data/binderRepository';
import { binderKeys } from './binderKeys';

export const useBinders = () =>
  useQuery({ queryKey: binderKeys.all, queryFn: binderRepository.list });
