import { useState } from 'react';

import type { FaceSide } from '@bindercraft/domain';
import { Button, ConfirmDialog } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/common/components/NavigationLink';
import { useMessages } from '@i18n/useMessages';

import { useDuplicateLeaf } from '../../hooks/useDuplicateLeaf';
import { useLeafActions } from '../../hooks/useLeafActions';
import { LeafLabel, Toolbar } from './LeafToolbar.styles';
import { PageFaceCopyAction } from './PageFaceCopyAction';

interface LeafToolbarProps {
  readonly artworkHref: string;
  readonly leafIndex: number;
  readonly onDuplicate?: () => void;
  readonly side: FaceSide;
}

export const LeafToolbar = ({
  artworkHref,
  leafIndex,
  onDuplicate,
  side,
}: LeafToolbarProps) => {
  const messages = useMessages();
  const duplicateLeaf = useDuplicateLeaf();
  const { canAdd, hasContent, leafCount, moveLeaf, removeLeaf } = useLeafActions();
  const [isConfirming, setIsConfirming] = useState(false);
  const leafNumber = leafIndex + 1;

  const requestRemoval = () => {
    if (hasContent(leafIndex)) setIsConfirming(true);
    else removeLeaf(leafIndex);
  };

  const actions = [
    {
      label: messages.workspace.earlier,
      isDisabled: leafIndex === 0,
      run: () => moveLeaf(leafIndex, -1),
    },
    {
      label: messages.workspace.later,
      isDisabled: leafIndex === leafCount - 1,
      run: () => moveLeaf(leafIndex, 1),
    },
    {
      label: messages.workspace.duplicateLeaf,
      isDisabled: !canAdd,
      run: () => {
        duplicateLeaf(leafIndex);
        onDuplicate?.();
      },
    },
    {
      label: messages.workspace.removeLeaf,
      isDisabled: leafCount === 1,
      run: requestRemoval,
    },
  ];

  const confirmation = isConfirming ? (
    <ConfirmDialog
      cancelLabel={messages.common.cancel}
      confirmLabel={messages.workspace.removeLeaf}
      confirmVariant="danger"
      description={messages.workspace.removeLeafDescription}
      onCancel={() => setIsConfirming(false)}
      onConfirm={() => {
        setIsConfirming(false);
        removeLeaf(leafIndex);
      }}
      title={messages.workspace.removeLeafTitle(leafNumber)}
    />
  ) : null;

  return (
    <Toolbar>
      <LeafLabel>{messages.workspace.face(leafNumber, side)}</LeafLabel>
      <NavigationLink href={artworkHref} size="compact" variant="quiet">
        {messages.artwork.open}
      </NavigationLink>
      {actions.map(({ isDisabled, label, run }) => (
        <Button
          aria-label={messages.workspace.leafAction(label, leafNumber)}
          disabled={isDisabled}
          key={label}
          onClick={run}
          size="compact"
          variant="quiet"
        >
          {label}
        </Button>
      ))}
      <PageFaceCopyAction leafIndex={leafIndex} onCopy={onDuplicate} side={side} />
      {confirmation}
    </Toolbar>
  );
};
