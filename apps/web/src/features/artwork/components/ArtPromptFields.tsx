import { ChoiceGroup, SelectField, TextAreaField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import type { ArtPromptSettings } from '../types/artPrompt';

interface ArtPromptFieldsProps {
  readonly cards: readonly { readonly name: string; readonly pocket: number }[];
  readonly onChange: (changes: Partial<ArtPromptSettings>) => void;
  readonly settings: ArtPromptSettings;
}

const NO_CARD = 'none';
const MAX_SCENE_LENGTH = 500;

const directionChoices = (['faithful', 'enhanced', 'creative'] as const).map((value) => ({
  value,
  ...messages.artPrompt.directions[value],
}));

export const ArtPromptFields = ({
  cards,
  onChange,
  settings: { cardPocket, direction, scene },
}: ArtPromptFieldsProps) => {
  const cardOptions = [
    ...cards.map(({ name, pocket }) => ({
      label: messages.artPrompt.cardOption(pocket, name),
      value: String(pocket),
    })),
    { label: messages.artPrompt.noCard, value: NO_CARD },
  ];
  const cardField =
    cards.length > 0 ? (
      <SelectField
        label={messages.artPrompt.card}
        onChange={(value) =>
          onChange({ cardPocket: value === NO_CARD ? null : Number(value) })
        }
        options={cardOptions}
        value={cardPocket === null ? NO_CARD : String(cardPocket)}
      />
    ) : null;
  const directionField =
    cardPocket === null ? null : (
      <ChoiceGroup
        choices={directionChoices}
        legend={messages.artPrompt.direction}
        onChange={(value) => onChange({ direction: value })}
        value={direction}
      />
    );

  return (
    <>
      {cardField}
      {directionField}
      <TextAreaField
        label={messages.artPrompt.scene}
        maxLength={MAX_SCENE_LENGTH}
        onChange={(event) => onChange({ scene: event.target.value })}
        placeholder={messages.artPrompt.sceneExample}
        value={scene}
      />
    </>
  );
};
