import type { ReactNode } from 'react';

import type { RelativeRect } from '@bindercraft/geometry';

import { getPocketLabel } from '../../data/getPocketLabel';
import { PocketFrame } from './Pocket.styles';
import { PocketContent } from './PocketContent';

interface ReadOnlyPocketProps {
  readonly artwork?: ReactNode;
  readonly card: { readonly id: string; readonly name: string } | null;
  readonly isLoading: boolean;
  readonly number: number;
  readonly rect: RelativeRect;
}

export const ReadOnlyPocket = ({
  artwork = null,
  card,
  isLoading,
  number,
  rect,
}: ReadOnlyPocketProps) => {
  const label = getPocketLabel({
    cardName: card?.name ?? null,
    hasArtwork: Boolean(artwork),
    number,
  });

  return (
    <PocketFrame $rect={rect} aria-label={label} role="img">
      <PocketContent
        artwork={artwork}
        cardId={card?.id ?? null}
        isLoading={isLoading}
        number={number}
      />
    </PocketFrame>
  );
};
