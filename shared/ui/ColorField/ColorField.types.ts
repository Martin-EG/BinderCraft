export interface ColorFieldProps {
  readonly disabled?: boolean;
  readonly label: string;
  readonly onChange: (color: string) => void;
  readonly value: string;
}
