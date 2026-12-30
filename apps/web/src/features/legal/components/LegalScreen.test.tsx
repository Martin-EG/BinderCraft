import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { LocaleProvider } from '@i18n/LocaleProvider';
import { messagesByLocale } from '@i18n/messages';
import type { LegalDocumentKind } from '@i18n/types/legal';

import { LegalScreen } from './LegalScreen';

const contact = { operator: null, supportEmail: 'help@example.com' };
const kinds: readonly LegalDocumentKind[] = ['privacy', 'terms', 'support'];
const locales = ['en', 'es'] as const;

describe('LegalScreen', () => {
  it('shows the extra content of its page', () => {
    renderFeature(
      <LegalScreen contact={contact} kind="privacy">
        <button type="button">Extra action</button>
      </LegalScreen>,
    );

    expect(screen.getByRole('button', { name: 'Extra action' })).toBeVisible();
  });

  it.each(locales.flatMap((locale) => kinds.map((kind) => ({ kind, locale }))))(
    'shows every section of $kind in $locale',
    async ({ kind, locale }) => {
      const { documents } = messagesByLocale[locale].legal;
      const { sections, title } = documents[kind];
      const { container } = renderFeature(
        <LocaleProvider initialLocale={locale}>
          <LegalScreen contact={contact} kind={kind} />
        </LocaleProvider>,
      );

      expect(screen.getByRole('heading', { level: 1, name: title })).toBeVisible();
      sections.forEach((section) =>
        expect(
          screen.getByRole('heading', { level: 2, name: section.title }),
        ).toBeVisible(),
      );
      expect(screen.getByRole('link', { name: 'help@example.com' })).toBeVisible();
      expect(await getAxeViolations(container)).toEqual([]);
    },
  );
});
