export interface SelectOption<Value extends string> {
  readonly label: string;
  readonly value: Value;
}

export interface SelectFieldProps<Value extends string> {
  readonly disabled?: boolean;
  readonly label: string;
  readonly onChange: (value: Value) => void;
  readonly options: readonly SelectOption<Value>[];
  readonly value: Value;
}
