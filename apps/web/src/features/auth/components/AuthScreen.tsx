import type { ReactNode } from 'react';

import { NavigationLink } from '@features/binder/components/common/NavigationLink';

import { AuthDescription, AuthLayout, AuthLinks, AuthTitle } from './AuthScreen.styles';

interface AuthLink {
  readonly href: string;
  readonly label: string;
}

interface AuthScreenProps {
  readonly children?: ReactNode;
  readonly description: string;
  readonly links?: readonly AuthLink[];
  readonly title: string;
}

export const AuthScreen = ({
  children,
  description,
  links = [],
  title,
}: AuthScreenProps) => {
  const linkList =
    links.length > 0 ? (
      <AuthLinks aria-label={title}>
        {links.map(({ href, label }) => (
          <NavigationLink href={href} key={href} size="compact" variant="quiet">
            {label}
          </NavigationLink>
        ))}
      </AuthLinks>
    ) : null;

  return (
    <AuthLayout>
      <div>
        <AuthTitle>{title}</AuthTitle>
        <AuthDescription>{description}</AuthDescription>
      </div>
      {children}
      {linkList}
    </AuthLayout>
  );
};
