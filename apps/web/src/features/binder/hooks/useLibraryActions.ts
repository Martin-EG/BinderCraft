import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Binder } from '@bindercraft/domain';
import { normalizeBinderName } from '@bindercraft/domain';

import { binderArchive } from '../data/binderArchive';
import { binderRepository } from '../data/binderRepository';
import { duplicateBinderWithArtwork } from '../data/duplicateBinderWithArtwork';
import { removeBinderWithArtwork } from '../data/removeBinderWithArtwork';
import { binderKeys } from './binderKeys';

interface NamedBinder {
  readonly binder: Binder;
  readonly name: string;
}

interface ArchiveChange {
  readonly binder: Binder;
  readonly isArchived: boolean;
}

export const useLibraryActions = () => {
  const queryClient = useQueryClient();
  const onSettled = () => queryClient.invalidateQueries({ queryKey: binderKeys.all });

  const archive = useMutation({
    mutationFn: ({ binder, isArchived }: ArchiveChange) =>
      binderArchive.setArchived(binder.id, isArchived),
    onSettled,
  });
  const duplicate = useMutation({
    mutationFn: ({ binder, name }: NamedBinder) =>
      duplicateBinderWithArtwork(binder, name),
    onSettled,
  });
  const remove = useMutation({ mutationFn: removeBinderWithArtwork, onSettled });
  const rename = useMutation({
    mutationFn: ({ binder, name }: NamedBinder) =>
      binderRepository.save({ ...binder, name: normalizeBinderName(name) }),
    onSettled,
  });

  return {
    duplicate: duplicate.mutate,
    hasError: archive.isError || duplicate.isError || remove.isError || rename.isError,
    lastArchived: archive.isSuccess ? archive.variables : null,
    remove: remove.mutate,
    rename: rename.mutate,
    setArchived: archive.mutate,
  };
};
