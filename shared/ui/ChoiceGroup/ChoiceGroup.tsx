import { useId } from 'react';

import {
  ChoiceCard,
  ChoiceDescription,
  ChoiceInput,
  ChoiceLabel,
  Choices,
  Fieldset,
  Legend,
} from './ChoiceGroup.styles';
import type { Choice, ChoiceGroupProps } from './ChoiceGroup.types';

export const ChoiceGroup = <Value extends string>({
  areLabelsHidden = false,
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
      <ChoiceCard key={choice.value} title={areLabelsHidden ? choice.label : undefined}>
        <ChoiceInput
          checked={choice.value === value}
          name={groupName}
          onChange={() => onChange(choice.value)}
          type="radio"
          value={choice.value}
        />
        {choice.visual}
        <ChoiceLabel $isHidden={areLabelsHidden}>{choice.label}</ChoiceLabel>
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
