import { useQuery } from '@tanstack/react-query';

import { binderArchive } from '../data/binderArchive';
import { binderKeys } from './binderKeys';
import { useBinders } from './useBinders';

export const useLibraryBinders = () => {
  const { data: binders, isError } = useBinders();
  const archive = useQuery({
    queryKey: binderKeys.archived,
    queryFn: binderArchive.listIds,
    retry: false,
  });
  const archivedIds = archive.data ?? [];

  return {
    active: binders?.filter(({ id }) => !archivedIds.includes(id)) ?? [],
    archived: binders?.filter(({ id }) => archivedIds.includes(id)) ?? [],
    hasArchiveError: archive.isError,
    isError,
    isLoading: !isError && (!binders || archive.isPending),
  };
};
