import { ChoiceGroup } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import type { BinderView } from '../types/viewer';

interface ViewSwitchProps {
  readonly onChange: (view: BinderView) => void;
  readonly view: BinderView;
}

const choices = [
  { label: messages.viewer.flat, value: 'flat' },
  { label: messages.viewer.spatial, value: 'spatial' },
] as const;

export const ViewSwitch = ({ onChange, view }: ViewSwitchProps) => (
  <ChoiceGroup
    choices={choices}
    legend={messages.viewer.view}
    onChange={onChange}
    value={view}
  />
);
