import { useState } from 'react';

import type { RelativeRect } from '@bindercraft/geometry';
import { messages } from '@i18n/messages';

import { CardFace } from '../common/CardFace';
import { PocketButton, PocketNumber } from './Pocket.styles';

interface PocketProps {
  readonly card: { readonly id: string; readonly name: string } | null;
  readonly isSelected: boolean;
  readonly number: number;
  readonly onActivate: () => void;
  readonly onDragEnd: () => void;
  readonly onDragStart: () => void;
  readonly rect: RelativeRect;
}

export const Pocket = ({
  card,
  isSelected,
  number,
  onActivate,
  onDragEnd,
  onDragStart,
  rect,
}: PocketProps) => {
  const [isDropTarget, setIsDropTarget] = useState(false);
  const label = card
    ? messages.workspace.pocketFilled(number, card.name)
    : messages.workspace.pocketEmpty(number);
  const content = card ? (
    <CardFace cardId={card.id} name={card.name} />
  ) : (
    <PocketNumber>{number}</PocketNumber>
  );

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
