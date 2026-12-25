import type { ReactNode } from 'react';

import type { RelativeRect } from '@bindercraft/geometry';
import { useMessages } from '@i18n/useMessages';

import { getPocketLabel } from '../../data/getPocketLabel';
import type { PocketFit } from '../../types/pocketFit';
import { PocketButton, PocketFrame } from './Pocket.styles';
import { PocketContent } from './PocketContent';

interface ReadOnlyPocketProps {
  readonly artwork?: ReactNode;
  readonly card: { readonly id: string; readonly name: string } | null;
  readonly fit: PocketFit;
  readonly isLoading: boolean;
  readonly number: number;
  readonly onOpen: () => void;
  readonly rect: RelativeRect;
}

export const ReadOnlyPocket = ({
  artwork = null,
  card,
  fit,
  isLoading,
  number,
  onOpen,
  rect,
}: ReadOnlyPocketProps) => {
  const messages = useMessages();
  const label = getPocketLabel(messages, {
    cardName: card?.name ?? null,
    hasArtwork: Boolean(artwork),
    number,
  });

  const content = (
    <PocketContent
      artwork={artwork}
      cardId={card?.id ?? null}
      fit={fit}
      isLoading={isLoading}
      number={number}
    />
  );

  if (card) {
    return (
      <PocketButton
        $isDropTarget={false}
        $isTarget={false}
        $rect={rect}
        aria-haspopup="dialog"
        aria-label={label}
        onClick={onOpen}
        type="button"
      >
        {content}
      </PocketButton>
    );
  }
  return (
    <PocketFrame $rect={rect} aria-label={label} role="img">
      {content}
    </PocketFrame>
  );
};
