import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { sendWaitlistRequest } from '../data/sendWaitlistRequest';
import { WaitlistForm } from './WaitlistForm';

vi.mock('../data/sendWaitlistRequest', () => ({ sendWaitlistRequest: vi.fn() }));

const submit = async (name: string, email: string) => {
  const field = screen.getByRole('textbox', { name: 'Email' });
  await userEvent.clear(field);
  if (email) await userEvent.type(field, email);
  await userEvent.click(screen.getByRole('button', { name }));
};

beforeEach(() => vi.mocked(sendWaitlistRequest).mockReset().mockResolvedValue('done'));

describe('WaitlistForm', () => {
  it('joins the list and confirms the email', async () => {
    const { container } = renderFeature(<WaitlistForm action="join" id="waitlist" />);
    expect(await getAxeViolations(container)).toEqual([]);
    await submit('Join the waitlist', ' ana@example.com ');

    expect(await screen.findByRole('status')).toHaveTextContent('ana@example.com');
    expect(sendWaitlistRequest).toHaveBeenCalledExactlyOnceWith('join', {
      email: 'ana@example.com',
      locale: 'en',
      trap: '',
    });
  });

  it('asks for a complete email before sending', async () => {
    renderFeature(<WaitlistForm action="join" />);
    await submit('Join the waitlist', 'ana@example');

    expect(screen.getByRole('alert')).toHaveTextContent('complete email address');
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInvalid();
    expect(sendWaitlistRequest).not.toHaveBeenCalled();
  });

  it('keeps the email when the list is busy, so it can be sent again', async () => {
    vi.mocked(sendWaitlistRequest).mockResolvedValueOnce('busy');
    renderFeature(<WaitlistForm action="join" />);
    await submit('Join the waitlist', 'ana@example.com');

    expect(await screen.findByRole('alert')).toHaveTextContent('Wait a minute');
    await userEvent.click(screen.getByRole('button', { name: 'Join the waitlist' }));
    expect(await screen.findByRole('status')).toBeVisible();
  });

  it('deletes an email without saying if it was on the list', async () => {
    renderFeature(<WaitlistForm action="leave" />);
    await submit('Remove my email', 'ana@example.com');

    expect(await screen.findByRole('status')).toHaveTextContent(
      'If ana@example.com was on the waitlist',
    );
    expect(vi.mocked(sendWaitlistRequest).mock.lastCall?.[0]).toBe('leave');
  });

  it('hides the trap from people and assistive technology', () => {
    const { container } = renderFeature(<WaitlistForm action="join" />);
    const trap = container.querySelector('[name="topic"]');

    expect(trap).toHaveAttribute('tabindex', '-1');
    expect(trap).toHaveAttribute('aria-hidden', 'true');
  });
});
