import type { ReactNode } from 'react';

import { Skeleton } from '@bindercraft/shared/ui';
import { PocketCard } from '@features/cards/components/PocketCard';

import type { PocketFit } from '../../types/pocketFit';
import { ProtectorShell } from '../common/ProtectorShell';
import { PocketNumber } from './Pocket.styles';

interface PocketContentProps {
  readonly artwork: ReactNode;
  readonly cardId: string | null;
  readonly fit: PocketFit;
  readonly isLoading: boolean;
  readonly number: number;
}

export const PocketContent = ({
  artwork,
  cardId,
  fit,
  isLoading,
  number,
}: PocketContentProps) => {
  const content = cardId ? (
    <PocketCard aperture={fit.aperture} cardId={cardId} />
  ) : (
    artwork
  );
  if (content) {
    return (
      <>
        {content}
        <ProtectorShell {...fit} />
      </>
    );
  }
  return isLoading ? <Skeleton /> : <PocketNumber>{number}</PocketNumber>;
};
