import { useState } from 'react';

import type { PageFace } from '@bindercraft/domain';
import { getPocketNumber } from '@bindercraft/domain';
import { Button } from '@bindercraft/shared/ui';
import { useCardName } from '@features/binder/hooks/useCardName';
import { useMessages } from '@i18n/useMessages';

import { useArtPrompt } from '../hooks/useArtPrompt';
import type { useStudio } from '../hooks/useStudio';
import { ArtPromptDialog } from './ArtPromptDialog';
import { Panel, PanelNote, PanelTitle } from './Panel.styles';

interface ArtPromptPanelProps {
  readonly face: PageFace;
  readonly studio: Pick<
    ReturnType<typeof useStudio>,
    'addImage' | 'gapMode' | 'geometry' | 'imageError' | 'plan' | 'selectEmptyPockets'
  > & { readonly stack: Pick<ReturnType<typeof useStudio>['stack'], 'isFull'> };
}

export const ArtPromptPanel = ({ face, studio }: ArtPromptPanelProps) => {
  const messages = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  const getCardName = useCardName();
  const cards = face.placements
    .map(({ cardId, position }) => ({
      name: getCardName(cardId),
      pocket: getPocketNumber(studio.geometry, position),
    }))
    .toSorted((first, second) => first.pocket - second.pocket);
  const prompt = useArtPrompt(face, studio, cards[0]?.pocket ?? null);
  const dialog = isOpen ? (
    <ArtPromptDialog
      cards={cards}
      imageError={studio.imageError}
      isFull={studio.stack.isFull}
      onAddImage={studio.addImage}
      onClose={() => setIsOpen(false)}
      onSelectAll={studio.selectEmptyPockets}
      prompt={prompt}
    />
  ) : null;

  return (
    <Panel aria-label={messages.artPrompt.title}>
      <PanelTitle>{messages.artPrompt.title}</PanelTitle>
      <PanelNote>{messages.artPrompt.description}</PanelNote>
      <Button onClick={() => setIsOpen(true)} variant="secondary">
        {messages.artPrompt.open}
      </Button>
      {dialog}
    </Panel>
  );
};
