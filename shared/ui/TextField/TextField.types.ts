import type { ComponentPropsWithRef } from 'react';

export interface TextFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id'> {
  readonly label: string;
  readonly isLabelHidden?: boolean;
  readonly error?: string | undefined;
}
