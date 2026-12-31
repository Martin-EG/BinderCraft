import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import LandingPage, { generateMetadata } from './page';

vi.mock('@i18n/readLocale', () => ({ readLocale: async () => 'es' }));

describe('LandingPage', () => {
  it('renders the landing page', () => {
    renderFeature(<LandingPage />);

    expect(screen.getByRole('form', { name: 'Join the beta waitlist' })).toBeVisible();
  });

  it('describes a shared link in the language of the visitor', async () => {
    const title = 'BinderCraft: únete a la lista de espera de la beta';

    expect(await generateMetadata()).toMatchObject({ openGraph: { title }, title });
  });
});
