import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { authRepository } from '@features/auth/data/authRepository';
import { renderFeature } from '@features/common/testing/renderFeature';
import { LocaleProvider } from '@i18n/LocaleProvider';

import { ColorModeToggle } from './ColorModeToggle';
import { LanguageSwitch } from './LanguageSwitch';

const renderSwitch = () =>
  renderFeature(
    <LocaleProvider initialLocale="en">
      <LanguageSwitch />
      <ColorModeToggle />
    </LocaleProvider>,
  );

afterEach(() => vi.restoreAllMocks());

describe('LanguageSwitch', () => {
  it('switches every text and back, and saves each choice', async () => {
    const saveLocale = vi.spyOn(authRepository, 'saveLocale').mockResolvedValue();
    renderSwitch();
    const spanish = screen.getByRole('button', { name: 'ES: ver en español' });
    expect(spanish).toHaveAttribute('lang', 'es');

    await userEvent.click(spanish);
    expect(screen.getByRole('button', { name: 'Tema oscuro' })).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'EN: view in English' }));
    expect(screen.getByRole('button', { name: 'Dark theme' })).toBeVisible();
    await waitFor(() =>
      expect(saveLocale.mock.calls.map(([locale]) => locale)).toEqual(['es', 'en']),
    );
  });

  it('keeps the new language when the account cannot be updated', async () => {
    const saveLocale = vi
      .spyOn(authRepository, 'saveLocale')
      .mockRejectedValue(new Error('Offline'));
    renderSwitch();
    await userEvent.click(screen.getByRole('button', { name: 'ES: ver en español' }));

    await waitFor(() => expect(saveLocale).toHaveBeenCalledOnce());
    expect(screen.getByRole('button', { name: 'Tema oscuro' })).toBeVisible();
  });
});
