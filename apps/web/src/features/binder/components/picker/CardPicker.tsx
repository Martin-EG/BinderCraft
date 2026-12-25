import { useState } from 'react';

import { ChoiceGroup } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { Picker, PickerTitle } from './CardPicker.styles';
import { CatalogCards } from './CatalogCards';
import { FullPageNotice } from './FullPageNotice';
import { OwnCards } from './OwnCards';

type CardSource = 'catalog' | 'own';

const getSources = (messages: Messages) =>
  [
    { label: messages.cards.own, value: 'own' },
    { label: messages.catalog.title, value: 'catalog' },
  ] as const;

interface CardPickerProps {
  readonly isCompact?: boolean;
}

export const CardPicker = ({ isCompact = false }: CardPickerProps) => {
  const messages = useMessages();
  const [source, setSource] = useState<CardSource>('own');
  const content =
    source === 'catalog' ? (
      <CatalogCards isCompact={isCompact} />
    ) : (
      <OwnCards isCompact={isCompact} />
    );
  const titleElement = isCompact ? null : (
    <PickerTitle>{messages.cards.title}</PickerTitle>
  );

  return (
    <Picker $isCompact={isCompact} aria-label={messages.cards.title}>
      {titleElement}
      <FullPageNotice />
      <ChoiceGroup
        isLegendHidden={isCompact}
        choices={getSources(messages)}
        legend={messages.cards.from}
        onChange={setSource}
        value={source}
      />
      {content}
    </Picker>
  );
};
