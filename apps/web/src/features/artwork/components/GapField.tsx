import type { GapMode } from '@bindercraft/print';
import { ChoiceGroup } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

interface GapFieldProps {
  readonly onChange: (gapMode: GapMode) => void;
  readonly value: GapMode;
}

const getGapChoices = (messages: Messages) =>
  (['compensated', 'continuous'] as const).map((value) => ({
    value,
    ...messages.artwork.gapModes[value],
  }));

export const GapField = ({ onChange, value }: GapFieldProps) => {
  const messages = useMessages();
  return (
    <ChoiceGroup
      choices={getGapChoices(messages)}
      legend={messages.artwork.gap}
      onChange={onChange}
      value={value}
    />
  );
};
