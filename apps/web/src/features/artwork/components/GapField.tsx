import type { GapMode } from '@bindercraft/print';
import { ChoiceGroup } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

interface GapFieldProps {
  readonly onChange: (gapMode: GapMode) => void;
  readonly value: GapMode;
}

const gapChoices = (['compensated', 'continuous'] as const).map((value) => ({
  value,
  ...messages.artwork.gapModes[value],
}));

export const GapField = ({ onChange, value }: GapFieldProps) => (
  <ChoiceGroup
    choices={gapChoices}
    legend={messages.artwork.gap}
    onChange={onChange}
    value={value}
  />
);
