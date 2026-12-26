import type { CoverColor } from '@bindercraft/domain';
import { coverColors } from '@bindercraft/domain';
import { ChoiceGroup } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { ColorSwatch } from './CoverColorField.styles';

interface CoverColorFieldProps {
  readonly onChange: (color: CoverColor) => void;
  readonly value: CoverColor;
}

export const CoverColorField = ({ onChange, value }: CoverColorFieldProps) => {
  const messages = useMessages();
  const choices = coverColors.map((color) => ({
    value: color,
    label: messages.create.colors[color],
    visual: <ColorSwatch $color={color} />,
  }));

  return (
    <ChoiceGroup
      areLabelsHidden
      choices={choices}
      legend={messages.create.cover}
      onChange={onChange}
      value={value}
    />
  );
};
