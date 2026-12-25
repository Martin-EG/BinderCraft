import { ChoiceGroup } from '@bindercraft/shared/ui';
import type { BinderView } from '@features/workspace/types/workspace';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

interface ViewSwitchProps {
  readonly onChange: (view: BinderView) => void;
  readonly view: BinderView;
}

const getChoices = (messages: Messages) =>
  [
    { label: messages.viewer.flat, value: 'flat' },
    { label: messages.viewer.spatial, value: 'spatial' },
  ] as const;

export const ViewSwitch = ({ onChange, view }: ViewSwitchProps) => {
  const messages = useMessages();
  return (
    <ChoiceGroup
      choices={getChoices(messages)}
      legend={messages.viewer.view}
      onChange={onChange}
      value={view}
    />
  );
};
