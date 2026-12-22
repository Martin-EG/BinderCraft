'use client';

import { messages } from '@i18n/messages';

import { Brand, Header } from './AppHeader.styles';
import { ColorModeToggle } from './ColorModeToggle';

export const AppHeader = () => (
  <Header>
    <Brand href="/">{messages.shell.brand}</Brand>
    <ColorModeToggle />
  </Header>
);
