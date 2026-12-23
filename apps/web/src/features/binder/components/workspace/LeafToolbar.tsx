import { useState } from 'react';

import type { FaceSide } from '@bindercraft/domain';
import { Button, ConfirmDialog } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/common/components/NavigationLink';
import { useMessages } from '@i18n/useMessages';

import { useLeafActions } from '../../hooks/useLeafActions';
import { LeafLabel, Toolbar } from './LeafToolbar.styles';

interface LeafToolbarProps {
  readonly artworkHref: string;
  readonly leafIndex: number;
  readonly side: FaceSide;
}

export const LeafToolbar = ({ artworkHref, leafIndex, side }: LeafToolbarProps) => {
  const messages = useMessages();
  const { hasContent, leafCount, moveLeaf, removeLeaf } = useLeafActions();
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
      {confirmation}
    </Toolbar>
  );
};
