import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { reportSharedBinder } from '../data/reportSharedBinder';
import { testToken } from '../testing/sharedFixture';
import { ReportDialog } from './ReportDialog';

vi.mock('../data/reportSharedBinder', () => ({ reportSharedBinder: vi.fn() }));

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

it('keeps the report after a failure, then confirms it', async () => {
  vi.mocked(reportSharedBinder).mockRejectedValueOnce(new Error('Offline'));
  const onClose = vi.fn();
  renderFeature(<ReportDialog onClose={onClose} token={testToken} />);
  await userEvent.click(screen.getByRole('radio', { name: 'Something else' }));
  await click('Send report');
  expect(await screen.findByRole('alert')).toHaveTextContent('was not sent');

  await click('Send report');
  expect(await screen.findByRole('status')).toHaveTextContent('Thank you');
  expect(reportSharedBinder).toHaveBeenLastCalledWith(testToken, {
    details: '',
    reason: 'other',
  });
  await click('Close');
  expect(onClose).toHaveBeenCalledOnce();
});
