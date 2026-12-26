import { useState } from 'react';

import type { Binder, CoverDesign } from '@bindercraft/domain';
import { Button, ConfirmDialog } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { countPlacements } from '../../data/countPlacements';
import { CoverDialog } from '../cover/CoverDialog';
import { CoverFace } from '../cover/CoverFace';
import { CoverLink, Tile, TileActions, TileName, TileSummary } from './BinderTile.styles';
import { RenameBinderDialog } from './RenameBinderDialog';

interface BinderTileProps {
  readonly binder: Binder;
  readonly isArchived: boolean;
  readonly onArchive: () => void;
  readonly onCoverChange: (cover: CoverDesign) => void;
  readonly onDelete: () => void;
  readonly onDuplicate: () => void;
  readonly onRename: (name: string) => void;
}

export const BinderTile = ({
  binder,
  isArchived,
  onArchive,
  onCoverChange,
  onDelete,
  onDuplicate,
  onRename,
}: BinderTileProps) => {
  const messages = useMessages();
  const [openDialog, setOpenDialog] = useState<'cover' | 'delete' | 'rename' | null>(
    null,
  );
  const closeDialog = () => setOpenDialog(null);

  const actions = [
    { label: messages.cover.title, run: () => setOpenDialog('cover') },
    { label: messages.library.rename, run: () => setOpenDialog('rename') },
    { label: messages.library.duplicate, run: onDuplicate },
    {
      label: isArchived ? messages.library.restore : messages.library.archive,
      run: onArchive,
    },
    { label: messages.common.delete, run: () => setOpenDialog('delete') },
  ];

  const coverDialog =
    openDialog === 'cover' ? (
      <CoverDialog
        binder={binder}
        onCancel={closeDialog}
        onSave={(cover) => {
          closeDialog();
          onCoverChange(cover);
        }}
      />
    ) : null;

  const renameDialog =
    openDialog === 'rename' ? (
      <RenameBinderDialog
        currentName={binder.name}
        onCancel={closeDialog}
        onRename={(name) => {
          closeDialog();
          onRename(name);
        }}
      />
    ) : null;

  const deleteDialog =
    openDialog === 'delete' ? (
      <ConfirmDialog
        cancelLabel={messages.common.cancel}
        confirmLabel={messages.common.delete}
        confirmVariant="danger"
        description={messages.library.deleteDescription}
        onCancel={closeDialog}
        onConfirm={() => {
          closeDialog();
          onDelete();
        }}
        title={messages.library.deleteTitle(binder.name)}
      />
    ) : null;

  return (
    <Tile>
      <CoverLink
        aria-label={messages.library.open(binder.name)}
        href={`/binders/${binder.id}`}
      >
        <CoverFace binder={binder} />
      </CoverLink>
      <div>
        <TileName>{binder.name}</TileName>
        <TileSummary>
          {messages.library.summary(
            messages.create.templates[binder.templateKey],
            binder.leaves.length,
            countPlacements(binder),
          )}
        </TileSummary>
      </div>
      <TileActions>
        {actions.map(({ label, run }) => (
          <Button
            aria-label={`${label}: ${binder.name}`}
            key={label}
            onClick={run}
            size="compact"
            variant="quiet"
          >
            {label}
          </Button>
        ))}
      </TileActions>
      {coverDialog}
      {renameDialog}
      {deleteDialog}
    </Tile>
  );
};
