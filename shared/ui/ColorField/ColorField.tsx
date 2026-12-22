import { ColorInput, ColorLabel } from './ColorField.styles';
import type { ColorFieldProps } from './ColorField.types';

export const ColorField = ({
  disabled = false,
  label,
  onChange,
  value,
}: ColorFieldProps) => (
  <ColorLabel>
    {label}
    <ColorInput
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      type="color"
      value={value}
    />
  </ColorLabel>
);
