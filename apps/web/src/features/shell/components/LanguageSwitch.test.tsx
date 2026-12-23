import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';
import { LocaleProvider } from '@i18n/LocaleProvider';

import { ColorModeToggle } from './ColorModeToggle';
import { LanguageSwitch } from './LanguageSwitch';

it('switches every text and back', async () => {
  renderWithDesign(
    <LocaleProvider initialLocale="en">
      <LanguageSwitch />
      <ColorModeToggle />
    </LocaleProvider>,
  );
  const spanish = screen.getByRole('button', { name: 'ES: ver en español' });
  expect(spanish).toHaveAttribute('lang', 'es');

  await userEvent.click(spanish);
  expect(screen.getByRole('button', { name: 'Tema oscuro' })).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'EN: view in English' }));
  expect(screen.getByRole('button', { name: 'Dark theme' })).toBeVisible();
});
