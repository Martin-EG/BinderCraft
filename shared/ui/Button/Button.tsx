import { StyledButton } from './Button.styles';
import type { ButtonProps } from './Button.types';

export const Button = ({
  disabled = false,
  isLoading = false,
  size = 'regular',
  type = 'button',
  variant = 'primary',
  ...buttonProps
}: ButtonProps) => (
  <StyledButton
    {...buttonProps}
    $size={size}
    $variant={variant}
    aria-busy={isLoading || undefined}
    disabled={disabled || isLoading}
    type={type}
  />
);
