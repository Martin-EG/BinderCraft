import type { ComponentPropsWithRef } from 'react';

export interface TextAreaFieldProps extends Omit<
  ComponentPropsWithRef<'textarea'>,
  'id'
> {
  readonly label: string;
}
