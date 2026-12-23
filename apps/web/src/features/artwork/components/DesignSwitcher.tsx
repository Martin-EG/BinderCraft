import { useEffect, useRef } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import type { FaceArtwork } from '../types/design';
import { DesignButton, DesignList } from './DesignSwitcher.styles';
import { DesignThumbnail } from './DesignThumbnail';
import { Panel, PanelNote, PanelTitle } from './Panel.styles';

interface DesignSwitcherProps {
  readonly artworks: readonly FaceArtwork[];
  readonly canAdd: boolean;
  readonly currentId: string;
  readonly onAdd: () => void;
  readonly onOpen: (designId: string) => void;
  readonly shouldFocus: boolean;
}

export const DesignSwitcher = ({
  artworks,
  canAdd,
  currentId,
  onAdd,
  onOpen,
  shouldFocus,
}: DesignSwitcherProps) => {
  const messages = useMessages();
  const title = useRef<HTMLHeadingElement>(null);
  const isNew = !artworks.some(({ design }) => design.id === currentId);

  useEffect(() => {
    if (shouldFocus) title.current?.focus();
  }, [shouldFocus]);

  const designElements = artworks.map(({ design, previewUrl }, index) => {
    const isCurrent = design.id === currentId;
    return (
      <li key={design.id}>
        <DesignButton
          aria-current={isCurrent}
          onClick={isCurrent ? undefined : () => onOpen(design.id)}
          type="button"
        >
          <DesignThumbnail url={previewUrl} />
          {messages.artwork.designNumber(index + 1)}
        </DesignButton>
      </li>
    );
  });
  const newNote = isNew ? <PanelNote>{messages.artwork.newDesign}</PanelNote> : null;

  return (
    <Panel aria-label={messages.artwork.designs}>
      <PanelTitle ref={title} tabIndex={-1}>
        {messages.artwork.designs}
      </PanelTitle>
      <DesignList>{designElements}</DesignList>
      {newNote}
      <Button disabled={!canAdd || isNew} onClick={onAdd} variant="secondary">
        {messages.artwork.addDesign}
      </Button>
    </Panel>
  );
};
