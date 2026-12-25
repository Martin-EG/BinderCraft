import { useId } from 'react';

import {
  ChoiceCard,
  ChoiceDescription,
  ChoiceInput,
  Choices,
  Fieldset,
  Legend,
} from './ChoiceGroup.styles';
import type { Choice, ChoiceGroupProps } from './ChoiceGroup.types';

export const ChoiceGroup = <Value extends string>({
  choices,
  disabled = false,
  isLegendHidden = false,
  legend,
  onChange,
  value,
}: ChoiceGroupProps<Value>) => {
  const groupName = useId();

  const renderChoice = (choice: Choice<Value>) => {
    const descriptionElement = choice.description ? (
      <ChoiceDescription>{choice.description}</ChoiceDescription>
    ) : null;

    return (
      <ChoiceCard key={choice.value}>
        <ChoiceInput
          checked={choice.value === value}
          name={groupName}
          onChange={() => onChange(choice.value)}
          type="radio"
          value={choice.value}
        />
        {choice.visual}
        <span>{choice.label}</span>
        {descriptionElement}
      </ChoiceCard>
    );
  };

  return (
    <Fieldset disabled={disabled}>
      <Legend $isHidden={isLegendHidden}>{legend}</Legend>
      <Choices>{choices.map(renderChoice)}</Choices>
    </Fieldset>
  );
};
