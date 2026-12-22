'use client';

import { SignOutButton } from '@features/auth/components/SignOutButton';
import { messages } from '@i18n/messages';

import { Brand, Header, HeaderActions } from './AppHeader.styles';
import { ColorModeToggle } from './ColorModeToggle';

export const AppHeader = () => (
  <Header>
    <Brand href="/">{messages.shell.brand}</Brand>
    <HeaderActions>
      <ColorModeToggle />
      <SignOutButton />
    </HeaderActions>
  </Header>
);
