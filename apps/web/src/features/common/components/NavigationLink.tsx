import type { ReactNode } from 'react';

import type { ButtonSize, ButtonVariant } from '@bindercraft/shared/ui';

import { StyledLink } from './NavigationLink.styles';

interface NavigationLinkProps {
  readonly children: ReactNode;
  readonly href: string;
  readonly size?: ButtonSize;
  readonly variant?: ButtonVariant;
}

export const NavigationLink = ({
  children,
  href,
  size = 'regular',
  variant = 'primary',
}: NavigationLinkProps) => (
  <StyledLink $size={size} $variant={variant} href={href}>
    {children}
  </StyledLink>
);
