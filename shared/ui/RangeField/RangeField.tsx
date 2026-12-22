import { RangeInput, RangeLabel, RangeValue } from './RangeField.styles';
import type { RangeFieldProps } from './RangeField.types';

export const RangeField = ({
  disabled = false,
  label,
  max,
  min,
  onChange,
  unit = '',
  value,
}: RangeFieldProps) => {
  const valueText = `${value}${unit}`;

  return (
    <RangeLabel>
      <span>{label}</span>
      <RangeValue aria-hidden>{valueText}</RangeValue>
      <RangeInput
        aria-label={label}
        aria-valuetext={valueText}
        disabled={disabled}
        max={max}
        min={min}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        type="range"
        value={value}
      />
    </RangeLabel>
  );
};
