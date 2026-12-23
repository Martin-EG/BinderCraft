import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { AuthForm } from './AuthForm';

const setup = (overrides: Partial<ComponentProps<typeof AuthForm>> = {}) => {
  const onSubmit = vi.fn();
  const view = renderWithDesign(
    <AuthForm
      errorCode={null}
      fields={['email', 'password']}
      isPending={false}
      onSubmit={onSubmit}
      submitLabel="Continue"
      {...overrides}
    />,
  );
  return { ...view, onSubmit };
};

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Continue' }));

describe('AuthForm', () => {
  it('submits valid credentials', async () => {
    const { container, onSubmit } = setup();
    await userEvent.type(screen.getByLabelText('Email'), 'collector@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'secret');
    await submit();

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      email: 'collector@example.com',
      password: 'secret',
    });
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('explains invalid fields', async () => {
    const { onSubmit } = setup();
    await submit();

    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(screen.getByText('Enter your password.')).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('requires a longer new password', async () => {
    const { onSubmit } = setup({ fields: ['password'], isNewPassword: true });
    await userEvent.type(screen.getByLabelText('New password'), 'short');
    await submit();

    expect(screen.getByRole('alert')).toHaveTextContent('at least 8');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('asks for a complete invitation code', async () => {
    const { onSubmit } = setup({ fields: ['invitationCode'] });
    await userEvent.type(screen.getByLabelText('Invitation code'), 'A1B2');
    await submit();
    expect(screen.getByText('Enter the 12 characters of your code.')).toBeVisible();

    await userEvent.type(screen.getByLabelText('Invitation code'), '-C3D4-E5F6');
    await submit();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ invitationCode: 'A1B2-C3D4-E5F6' }),
    );
  });

  it('shows a provider error', () => {
    setup({ errorCode: 'credentials' });

    expect(screen.getByRole('alert')).toHaveTextContent('not correct');
  });
});
