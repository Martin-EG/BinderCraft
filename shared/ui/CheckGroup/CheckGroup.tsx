import {
  ChoiceCard,
  ChoiceInput,
  ChoiceLabel,
  Choices,
  Fieldset,
  Legend,
} from '../ChoiceGroup/ChoiceGroup.styles';
import type { CheckGroupProps, CheckOption } from './CheckGroup.types';

export const CheckGroup = <Value extends string>({
  disabled = false,
  isRequired = false,
  legend,
  onToggle,
  options,
  values,
}: CheckGroupProps<Value>) => {
  const renderOption = ({ label, value }: CheckOption<Value>) => {
    const isChecked = values.includes(value);
    const isLastChecked = isRequired && isChecked && values.length === 1;

    return (
      <ChoiceCard key={value}>
        <ChoiceInput
          checked={isChecked}
          disabled={isLastChecked}
          onChange={() => onToggle(value)}
          type="checkbox"
          value={value}
        />
        <ChoiceLabel $isHidden={false}>{label}</ChoiceLabel>
      </ChoiceCard>
    );
  };

  return (
    <Fieldset disabled={disabled}>
      <Legend $isHidden={false}>{legend}</Legend>
      <Choices>{options.map(renderOption)}</Choices>
    </Fieldset>
  );
};
