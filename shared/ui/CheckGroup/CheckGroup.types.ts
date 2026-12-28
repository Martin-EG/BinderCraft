export interface CheckOption<Value extends string> {
  readonly value: Value;
  readonly label: string;
}

export interface CheckGroupProps<Value extends string> {
  readonly legend: string;
  readonly options: readonly CheckOption<Value>[];
  readonly values: readonly Value[];
  readonly onToggle: (value: Value) => void;
  readonly disabled?: boolean;
  readonly isRequired?: boolean;
}
