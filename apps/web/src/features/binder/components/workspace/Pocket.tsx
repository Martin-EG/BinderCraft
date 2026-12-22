import type { ReactNode } from 'react';
import { useState } from 'react';

import type { RelativeRect } from '@bindercraft/geometry';
import { Skeleton } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { PlacedCard } from '../common/PlacedCard';
import { PocketButton, PocketNumber } from './Pocket.styles';

interface PocketProps {
  readonly artwork?: ReactNode;
  readonly card: { readonly id: string; readonly name: string } | null;
  readonly isLoading?: boolean;
  readonly isSelected: boolean;
  readonly number: number;
  readonly onActivate: () => void;
  readonly onDragEnd: () => void;
  readonly onDragStart: () => void;
  readonly rect: RelativeRect;
}

export const Pocket = ({
  artwork = null,
  card,
  isLoading = false,
  isSelected,
  number,
  onActivate,
  onDragEnd,
  onDragStart,
  rect,
}: PocketProps) => {
  const [isDropTarget, setIsDropTarget] = useState(false);
  const emptyLabel = artwork
    ? messages.workspace.pocketArtwork(number)
    : messages.workspace.pocketEmpty(number);
  const label = card ? messages.workspace.pocketFilled(number, card.name) : emptyLabel;
  const empty = isLoading ? <Skeleton /> : <PocketNumber>{number}</PocketNumber>;
  const content = card ? <PlacedCard cardId={card.id} /> : (artwork ?? empty);

  return (
    <PocketButton
      $isDropTarget={isDropTarget}
      $rect={rect}
      aria-label={label}
      aria-pressed={isSelected}
      draggable={card !== null}
      onClick={onActivate}
      onDragEnd={onDragEnd}
      onDragLeave={() => setIsDropTarget(false)}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDropTarget(true);
      }}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', label);
        onDragStart();
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDropTarget(false);
        onActivate();
      }}
      type="button"
    >
      {content}
    </PocketButton>
  );
};
