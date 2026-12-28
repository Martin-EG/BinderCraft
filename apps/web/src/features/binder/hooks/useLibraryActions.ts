import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Binder, CoverDesign } from '@bindercraft/domain';
import { normalizeBinderName, setCover } from '@bindercraft/domain';

import { binderArchive } from '../data/binderArchive';
import { binderRepository } from '../data/binderRepository';
import { duplicateBinderWithArtwork } from '../data/duplicateBinderWithArtwork';
import { removeBinderWithArtwork } from '../data/removeBinderWithArtwork';
import { binderKeys } from './binderKeys';

interface NamedBinder {
  readonly binder: Binder;
  readonly name: string;
}

interface CoverChange {
  readonly binder: Binder;
  readonly cover: CoverDesign;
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
  const changeCover = useMutation({
    mutationFn: ({ binder, cover }: CoverChange) =>
      binderRepository.save(setCover(binder, cover)),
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
    changeCover: changeCover.mutate,
    duplicate: duplicate.mutate,
    error:
      [archive, changeCover, duplicate, remove, rename].find(({ isError }) => isError)
        ?.error ?? null,
    lastArchived: archive.isSuccess ? archive.variables : null,
    remove: remove.mutate,
    rename: rename.mutate,
    setArchived: archive.mutate,
  };
};
