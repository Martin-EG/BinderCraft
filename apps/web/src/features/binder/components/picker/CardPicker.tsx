import { useState } from 'react';

import { ChoiceGroup } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { Picker, PickerTitle } from './CardPicker.styles';
import { CatalogCards } from './CatalogCards';
import { OwnCards } from './OwnCards';

type CardSource = 'catalog' | 'own';

const sources = [
  { label: messages.cards.own, value: 'own' },
  { label: messages.catalog.title, value: 'catalog' },
] as const;

export const CardPicker = () => {
  const [source, setSource] = useState<CardSource>('own');
  const content = source === 'catalog' ? <CatalogCards /> : <OwnCards />;

  return (
    <Picker aria-label={messages.cards.title}>
      <PickerTitle>{messages.cards.title}</PickerTitle>
      <ChoiceGroup
        choices={sources}
        legend={messages.cards.from}
        onChange={setSource}
        value={source}
      />
      {content}
    </Picker>
  );
};
