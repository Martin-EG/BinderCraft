import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import PrivacyPage, { generateMetadata } from './page';

vi.mock('@i18n/readLocale', () => ({ readLocale: async () => 'en' }));

it('renders the privacy page with its own title', async () => {
  renderFeature(<PrivacyPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'Your email and the waitlist' }),
  ).toBeVisible();
  expect((await generateMetadata()).title).toBe(
    'Your email and the waitlist · BinderCraft',
  );
});
