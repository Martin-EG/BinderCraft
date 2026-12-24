import { Spinner } from '../Spinner';
import { BusyLabel, BusySpinner, StyledButton } from './Button.styles';
import type { ButtonProps } from './Button.types';

export const Button = ({
  children,
  disabled = false,
  isLoading = false,
  size = 'regular',
  type = 'button',
  variant = 'primary',
  ...buttonProps
}: ButtonProps) => {
  const content = isLoading ? (
    <>
      <BusyLabel>{children}</BusyLabel>
      <BusySpinner>
        <Spinner />
      </BusySpinner>
    </>
  ) : (
    children
  );

  return (
    <StyledButton
      {...buttonProps}
      $size={size}
      $variant={variant}
      aria-busy={isLoading || undefined}
      disabled={disabled || isLoading}
      type={type}
    >
      {content}
    </StyledButton>
  );
};
