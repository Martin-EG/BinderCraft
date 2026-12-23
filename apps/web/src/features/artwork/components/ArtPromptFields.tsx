import { ChoiceGroup, SelectField, TextAreaField } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import type { ArtPromptSettings } from '../types/artPrompt';

interface ArtPromptFieldsProps {
  readonly cards: readonly { readonly name: string; readonly pocket: number }[];
  readonly onChange: (changes: Partial<ArtPromptSettings>) => void;
  readonly settings: ArtPromptSettings;
}

const NO_CARD = 'none';
const MAX_SCENE_LENGTH = 500;

const getDirectionChoices = (messages: Messages) =>
  (['faithful', 'enhanced', 'creative'] as const).map((value) => ({
    value,
    ...messages.artPrompt.directions[value],
  }));

export const ArtPromptFields = ({
  cards,
  onChange,
  settings: { cardPocket, direction, scene },
}: ArtPromptFieldsProps) => {
  const messages = useMessages();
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
        choices={getDirectionChoices(messages)}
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
