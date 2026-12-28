import { AuthApiError } from '@supabase/supabase-js';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { navigateTo } from '@features/auth/data/navigateTo';
import { renderFeature } from '@features/common/testing/renderFeature';

import { deleteAccount } from '../data/deleteAccount';
import { DeleteAccountDialog } from './DeleteAccountDialog';

vi.mock('@features/auth/data/navigateTo', () => ({ navigateTo: vi.fn() }));
vi.mock('../data/deleteAccount', () => ({ deleteAccount: vi.fn() }));

const setup = () => {
  const onCancel = vi.fn();
  renderFeature(<DeleteAccountDialog onCancel={onCancel} />);
  return onCancel;
};
const confirm = () =>
  userEvent.click(screen.getByRole('button', { name: 'Delete my account' }));
const enterPassword = () => userEvent.type(screen.getByLabelText('Password'), 'secret');

beforeEach(() => vi.clearAllMocks());

describe('DeleteAccountDialog', () => {
  it('needs the password before it deletes the account', async () => {
    setup();
    await confirm();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your password.');
    expect(deleteAccount).not.toHaveBeenCalled();

    await enterPassword();
    await confirm();
    await waitFor(() => expect(navigateTo).toHaveBeenCalledOnce());
    expect(deleteAccount).toHaveBeenCalledExactlyOnceWith('secret');
  });

  it.each([
    ['invalid_credentials', 'The password is not correct.'],
    ['over_request_rate_limit', 'Too many attempts.'],
    ['other', 'Your account was not deleted.'],
  ])('explains the failure %s', async (code, message) => {
    vi.mocked(deleteAccount).mockRejectedValueOnce(new AuthApiError('Failed', 400, code));
    setup();
    await enterPassword();
    await confirm();

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('cannot be closed while the account is being deleted', async () => {
    vi.mocked(deleteAccount).mockReturnValueOnce(new Promise(() => undefined));
    const onCancel = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();

    await enterPassword();
    await confirm();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled(),
    );
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
