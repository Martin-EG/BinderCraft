import type { ReactNode } from 'react';

export interface Choice<Value extends string> {
  readonly value: Value;
  readonly label: string;
  readonly description?: string;
  readonly visual?: ReactNode;
}

export interface ChoiceGroupProps<Value extends string> {
  readonly legend: string;
  readonly areLabelsHidden?: boolean;
  readonly isLegendHidden?: boolean;
  readonly choices: readonly Choice<Value>[];
  readonly value: Value;
  readonly onChange: (value: Value) => void;
  readonly disabled?: boolean;
}
