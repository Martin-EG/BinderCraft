import { useId } from 'react';

import { Icon } from '../Icon';
import { Field, Label, Select, SelectBox } from './SelectField.styles';
import type { SelectFieldProps } from './SelectField.types';

export const SelectField = <Value extends string>({
  disabled = false,
  label,
  onChange,
  options,
  value,
}: SelectFieldProps<Value>) => {
  const selectId = useId();
  const optionElements = options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  ));

  return (
    <Field>
      <Label htmlFor={selectId}>{label}</Label>
      <SelectBox>
        <Select
          disabled={disabled}
          id={selectId}
          onChange={(event) => {
            const selected = options[event.target.selectedIndex];
            if (selected) onChange(selected.value);
          }}
          value={value}
        >
          {optionElements}
        </Select>
        <Icon name="chevronDown" />
      </SelectBox>
    </Field>
  );
};
