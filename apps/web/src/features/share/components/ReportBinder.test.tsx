import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { testToken } from '../testing/sharedFixture';
import { ReportBinder } from './ReportBinder';

it('opens and closes the report', async () => {
  renderFeature(<ReportBinder token={testToken} />);
  await userEvent.click(screen.getByRole('button', { name: 'Report binder' }));
  expect(screen.getByRole('dialog', { name: 'Report this binder' })).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('dialog')).toBeNull();
});
