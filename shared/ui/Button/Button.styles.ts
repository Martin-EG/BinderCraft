import styled, { css } from 'styled-components';

import type { ButtonSize, ButtonVariant } from './Button.types';

export interface ButtonStyleProps {
  readonly $variant: ButtonVariant;
  readonly $size: ButtonSize;
}

const variantStyles = {
  primary: css`
    background: ${({ theme }) => theme.colors.interactive.primary};
    color: ${({ theme }) => theme.colors.text.onPrimary};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.interactive.primaryHover};
    }
  `,
  secondary: css`
    border-color: ${({ theme }) => theme.colors.border.control};
    background: ${({ theme }) => theme.colors.surface.default};
    color: ${({ theme }) => theme.colors.text.primary};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.interactive.quietHover};
    }
  `,
  danger: css`
    background: ${({ theme }) => theme.colors.interactive.danger};
    color: ${({ theme }) => theme.colors.text.onDanger};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.interactive.dangerHover};
    }
  `,
  quiet: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.text.primary};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.interactive.quietHover};
    }
  `,
};

const sizeStyles = {
  regular: css`
    min-height: ${({ theme }) => theme.sizes.control};
    padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  `,
  compact: css`
    min-height: ${({ theme }) => theme.sizes.controlCompact};
    padding: ${({ theme }) => `${theme.spacing.xxs} ${theme.spacing.sm}`};
    font-size: ${({ theme }) => theme.typography.size.caption};
  `,
};

export const buttonStyles = css<ButtonStyleProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.xs};
  border: ${({ theme }) => theme.borders.thin} solid transparent;
  border-radius: ${({ theme }) => theme.radius.sm};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  text-decoration: none;
  cursor: pointer;
  transition: background-color ${({ theme }) => theme.motion.duration.fast}
    ${({ theme }) => theme.motion.easing.standard};

  &:disabled {
    cursor: not-allowed;
  }

  &:disabled:not([aria-busy='true']) {
    opacity: ${({ theme }) => theme.opacity.disabled};
  }

  &[aria-busy='true'] {
    position: relative;
    cursor: progress;
  }

  ${({ $size }) => sizeStyles[$size]}
  ${({ $variant }) => variantStyles[$variant]}
`;

// The hidden label keeps the width and the accessible name of the button.
export const BusyLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: inherit;
  opacity: 0;
`;

export const BusySpinner = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
`;

export const StyledButton = styled.button<ButtonStyleProps>`
  ${buttonStyles}
`;
