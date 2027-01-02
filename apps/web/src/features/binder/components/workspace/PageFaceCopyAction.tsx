import { useState } from 'react';

import type { FaceSide } from '@bindercraft/domain';
import {
  Button,
  Dialog,
  DialogActions,
  DialogForm,
  SelectField,
} from '@bindercraft/shared/ui';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { useDuplicatePageFace } from '../../hooks/useDuplicatePageFace';
import { useLeafCopyStatus } from '../../hooks/useLeafCopyStatus';
import type { FaceCopyMode } from '../../types/pageFaceCopy';

interface PageFaceCopyActionProps {
  readonly leafIndex: number;
  readonly onCopy?: () => void;
  readonly side: FaceSide;
}

export const PageFaceCopyAction = ({
  leafIndex,
  onCopy,
  side,
}: PageFaceCopyActionProps) => {
  const {
    binder: { id, leaves },
  } = useWorkspaceBinder();
  const { workspace, common } = useMessages();
  const { getArtworks, hasError, isLoading } = useBinderArtwork(id);
  const duplicate = useDuplicatePageFace();
  const { isCopying } = useLeafCopyStatus();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<FaceCopyMode>('both');
  const source = leaves[leafIndex]?.[side];
  if (!source) return null;

  const targets = leaves.flatMap((leaf, index) =>
    [leaf.front, leaf.back]
      .filter((face) => face.id !== source.id)
      .map((face) => ({
        face,
        label: workspace.face(index + 1, face.side),
        leafId: leaf.id,
        value: face.id,
      })),
  );
  const target = targets.find(({ value }) => value === selectedId);
  const hasCards = source.placements.length > 0;
  const hasArt = getArtworks(source.id).length > 0;
  const artAvailable = !isLoading && !hasError;
  const modes = [
    ...(hasCards && hasArt && artAvailable
      ? [{ label: workspace.copyBoth, value: 'both' as const }]
      : []),
    ...(hasCards ? [{ label: workspace.copyCards, value: 'cards' as const }] : []),
    ...(hasArt && artAvailable
      ? [{ label: workspace.copyArt, value: 'artwork' as const }]
      : []),
  ];
  const canCopy = !isCopying && modes.length > 0 && targets.length > 0;
  const close = () => setSelectedId(null);
  const replacesCards = target && mode !== 'artwork' && target.face.placements.length > 0;
  const targetArtwork = target ? getArtworks(target.value) : [];
  const replacesArt = mode !== 'cards' && targetArtwork.length > 0;
  const replacesContent = replacesCards || replacesArt;

  const dialog = target ? (
    <Dialog onClose={close} title={workspace.copyFace}>
      <DialogForm
        onSubmit={(event) => {
          event.preventDefault();
          if (!canCopy || !modes.some(({ value }) => value === mode)) return;
          duplicate({
            mode,
            source,
            target: target.face,
            targetArtwork: Object.fromEntries(
              targetArtwork.map(({ design }) => [design.id, design.revision]),
            ),
            targetLeafId: target.leafId,
          });
          close();
          onCopy?.();
        }}
      >
        <SelectField
          label={workspace.copyTarget}
          onChange={setSelectedId}
          options={targets}
          value={target.value}
        />
        <SelectField
          label={workspace.copyContent}
          onChange={setMode}
          options={modes}
          value={mode}
        />
        {replacesContent ? <p role="status">{workspace.copyReplaceWarning}</p> : null}
        <DialogActions>
          <Button onClick={close} variant="secondary">
            {common.cancel}
          </Button>
          <Button
            disabled={!canCopy}
            type="submit"
            variant={replacesContent ? 'danger' : 'primary'}
          >
            {replacesContent ? workspace.copyReplace : workspace.copyFace}
          </Button>
        </DialogActions>
      </DialogForm>
    </Dialog>
  ) : null;

  return (
    <>
      <Button
        aria-label={`${workspace.copyFace}: ${workspace.face(leafIndex + 1, side)}`}
        disabled={!canCopy}
        onClick={() => {
          const [firstMode] = modes;
          const [firstTarget] = targets;
          if (!firstMode || !firstTarget) return;
          setMode(firstMode.value);
          setSelectedId(firstTarget.value);
        }}
        size="compact"
        variant="quiet"
      >
        {workspace.copyFace}
      </Button>
      {dialog}
    </>
  );
};
