import { TextField } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import type { CardDetails } from '../../types/cardForm';

interface CardDetailFieldsProps {
  readonly details: CardDetails;
  readonly nameError: string | undefined;
  readonly onChange: (details: CardDetails) => void;
}

const getFields = (messages: Messages) =>
  [
    { key: 'name', label: messages.cards.name, maxLength: 80 },
    { key: 'game', label: messages.cards.game, maxLength: 40 },
    { key: 'setName', label: messages.cards.setName, maxLength: 80 },
    { key: 'collectorNumber', label: messages.cards.number, maxLength: 20 },
  ] as const;

export const CardDetailFields = ({
  details,
  nameError,
  onChange,
}: CardDetailFieldsProps) => {
  const messages = useMessages();
  return getFields(messages).map(({ key, ...field }) => (
    <TextField
      {...field}
      error={key === 'name' ? nameError : undefined}
      key={key}
      onChange={(event) => onChange({ ...details, [key]: event.target.value })}
      value={details[key]}
    />
  ));
};
