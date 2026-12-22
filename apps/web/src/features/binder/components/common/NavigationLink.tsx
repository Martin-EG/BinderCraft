import type { ReactNode } from 'react';

import type { ButtonVariant } from '@bindercraft/shared/ui';

import { StyledLink } from './NavigationLink.styles';

interface NavigationLinkProps {
  readonly children: ReactNode;
  readonly href: string;
  readonly variant?: ButtonVariant;
}

export const NavigationLink = ({
  children,
  href,
  variant = 'primary',
}: NavigationLinkProps) => (
  <StyledLink $size="regular" $variant={variant} href={href}>
    {children}
  </StyledLink>
);
