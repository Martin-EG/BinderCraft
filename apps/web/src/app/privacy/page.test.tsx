import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import PrivacyPage, { generateMetadata } from './page';

vi.mock('@i18n/readLocale', () => ({ readLocale: async () => 'en' }));

it('renders the notice with the form to leave the waitlist and its own title', async () => {
  renderFeature(<PrivacyPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'Privacy notice' })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Beta waitlist' })).toBeVisible();
  expect(screen.getByRole('form', { name: 'Remove my email' })).toBeVisible();
  expect((await generateMetadata()).title).toBe('Privacy notice · BinderCraft');
});

it('says how long backups keep deleted content', () => {
  renderFeature(<PrivacyPage />);

  expect(screen.getByText(/deleted about 30 days after it is made/)).toBeVisible();
  expect(screen.queryByText(/we keep none of our own/)).not.toBeInTheDocument();
});
