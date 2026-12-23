'use client';

import { SignOutButton } from '@features/auth/components/SignOutButton';
import { useMessages } from '@i18n/useMessages';

import { Brand, Header, HeaderActions } from './AppHeader.styles';
import { ColorModeToggle } from './ColorModeToggle';
import { LanguageSwitch } from './LanguageSwitch';

export const AppHeader = () => {
  const messages = useMessages();
  return (
    <Header>
      <Brand href="/">{messages.shell.brand}</Brand>
      <HeaderActions>
        <LanguageSwitch />
        <ColorModeToggle />
        <SignOutButton />
      </HeaderActions>
    </Header>
  );
};
