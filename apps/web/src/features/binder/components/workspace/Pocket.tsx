import type { ReactNode } from 'react';
import { useState } from 'react';

import type { RelativeRect } from '@bindercraft/geometry';
import { useMessages } from '@i18n/useMessages';

import { getPocketLabel } from '../../data/getPocketLabel';
import { useScrollToTarget } from '../../hooks/useScrollToTarget';
import { useTargetFocus } from '../../hooks/useTargetFocus';
import type { PocketFit } from '../../types/pocketFit';
import { PocketButton } from './Pocket.styles';
import { PocketContent } from './PocketContent';

interface PocketProps {
  readonly artwork?: ReactNode;
  readonly canDrag?: boolean;
  readonly card: { readonly id: string; readonly name: string } | null;
  readonly fit: PocketFit;
  readonly isLoading?: boolean;
  readonly isSelected: boolean;
  readonly isTarget?: boolean;
  readonly number: number;
  readonly onActivate: () => void;
  readonly onDragEnd: () => void;
  readonly onDragStart: () => void;
  readonly rect: RelativeRect;
}

export const Pocket = ({
  artwork = null,
  canDrag = true,
  card,
  fit,
  isLoading = false,
  isSelected,
  isTarget = false,
  number,
  onActivate,
  onDragEnd,
  onDragStart,
  rect,
}: PocketProps) => {
  const messages = useMessages();
  const button = useScrollToTarget<HTMLButtonElement>(isTarget);
  useTargetFocus(button, isTarget);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const label = getPocketLabel(messages, {
    cardName: card?.name ?? null,
    hasArtwork: Boolean(artwork),
    number,
  });

  return (
    <PocketButton
      $isDropTarget={isDropTarget}
      $isTarget={isTarget}
      $rect={rect}
      aria-label={label}
      aria-pressed={isSelected || isTarget}
      draggable={canDrag && card !== null}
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
      ref={button}
      type="button"
    >
      <PocketContent
        artwork={artwork}
        cardId={card?.id ?? null}
        fit={fit}
        isLoading={isLoading}
        number={number}
      />
    </PocketButton>
  );
};
