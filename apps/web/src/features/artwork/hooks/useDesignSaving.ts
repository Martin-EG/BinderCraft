import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { RevisionConflictError } from '@features/binder/data/RevisionConflictError';
import { useLeaveWarning } from '@features/binder/hooks/useLeaveWarning';

import { isDesignChanged } from '../data/isDesignChanged';
import { removeFaceDesign } from '../data/removeFaceDesign';
import { saveFaceDesign } from '../data/saveFaceDesign';
import type { ArtworkImage } from '../types/artwork';
import type { DesignSettings, SavedDesign } from '../types/design';
import { artworkKeys } from './artworkKeys';

interface DesignSavingInput {
  readonly binderId: string;
  readonly designId: string;
  readonly faceId: string;
  readonly image: ArtworkImage | null;
  readonly initial: SavedDesign | null;
  readonly settings: DesignSettings;
}

export const useDesignSaving = ({
  binderId,
  designId,
  faceId,
  image,
  initial,
  settings,
}: DesignSavingInput) => {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(initial);
  const isChanged = isDesignChanged(saved, image, settings);
  useLeaveWarning(isChanged);
  const refreshBinder = () =>
    queryClient.invalidateQueries({ queryKey: artworkKeys.binder(binderId) });

  const saving = useMutation({
    mutationFn: async () => {
      if (image)
        setSaved(await saveFaceDesign({ designId, faceId, image, saved, settings }));
    },
    networkMode: 'always',
    onSuccess: refreshBinder,
  });
  const removal = useMutation({
    mutationFn: async () => {
      if (saved) await removeFaceDesign(saved.design);
    },
    networkMode: 'always',
    onSettled: refreshBinder,
  });

  return {
    canSave: isChanged && settings.region.length > 0,
    hasConflict: saving.error instanceof RevisionConflictError,
    hasRemoveError: removal.isError,
    hasSaveError: saving.isError,
    isChanged,
    isRemoving: removal.isPending,
    isSaved: saved !== null,
    isSaving: saving.isPending,
    remove: removal.mutateAsync,
    save: () => saving.mutate(),
  };
};
