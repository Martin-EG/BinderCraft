import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Binder } from '@bindercraft/domain';
import { duplicateBinder, normalizeBinderName } from '@bindercraft/domain';

import { binderRepository } from '../data/binderRepository';
import { createId } from '../data/createId';
import { binderKeys } from './binderKeys';

interface NamedBinder {
  readonly binder: Binder;
  readonly name: string;
}

export const useLibraryActions = () => {
  const queryClient = useQueryClient();
  const onSettled = () => queryClient.invalidateQueries({ queryKey: binderKeys.all });

  const duplicate = useMutation({
    mutationFn: ({ binder, name }: NamedBinder) =>
      binderRepository.save(duplicateBinder(binder, name, createId)),
    onSettled,
  });
  const remove = useMutation({ mutationFn: binderRepository.remove, onSettled });
  const rename = useMutation({
    mutationFn: ({ binder, name }: NamedBinder) =>
      binderRepository.save({ ...binder, name: normalizeBinderName(name) }),
    onSettled,
  });

  return {
    duplicate: duplicate.mutate,
    hasError: duplicate.isError || remove.isError || rename.isError,
    remove: remove.mutate,
    rename: rename.mutate,
  };
};
