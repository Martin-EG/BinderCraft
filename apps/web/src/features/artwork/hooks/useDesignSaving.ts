import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import type { CropPlan } from '@bindercraft/geometry';
import { RevisionConflictError } from '@features/binder/data/RevisionConflictError';
import { useLeaveWarning } from '@features/binder/hooks/useLeaveWarning';

import { isDesignChanged } from '../data/isDesignChanged';
import { removeFaceDesign } from '../data/removeFaceDesign';
import { saveFaceDesign } from '../data/saveFaceDesign';
import type { DesignLayout, SavedDesign } from '../types/design';
import type { EditedLayer } from '../types/layer';
import { artworkKeys } from './artworkKeys';

interface DesignSavingInput {
  readonly binderId: string;
  readonly designId: string;
  readonly faceId: string;
  readonly initial: SavedDesign | null;
  readonly layers: readonly EditedLayer[];
  readonly layout: DesignLayout;
  readonly plan: CropPlan | null;
}

export const useDesignSaving = ({
  binderId,
  designId,
  faceId,
  initial,
  layers,
  layout,
  plan,
}: DesignSavingInput) => {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(initial);
  const isChanged = isDesignChanged(saved, layers, layout);
  useLeaveWarning(isChanged);
  const refreshBinder = () =>
    queryClient.invalidateQueries({ queryKey: artworkKeys.binder(binderId) });

  const saving = useMutation({
    mutationFn: async () => {
      if (!plan) return;
      setSaved(await saveFaceDesign({ designId, faceId, layers, layout, plan, saved }));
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
    canSave: isChanged && plan !== null && layers.length > 0,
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
