import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { ReportForm } from './ReportForm';

const setup = (overrides: Partial<ComponentProps<typeof ReportForm>> = {}) => {
  const onCancel = vi.fn();
  const onSend = vi.fn();
  const view = renderWithDesign(
    <ReportForm
      hasError={false}
      isPending={false}
      onCancel={onCancel}
      onSend={onSend}
      {...overrides}
    />,
  );
  return { ...view, onCancel, onSend };
};
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('ReportForm', () => {
  it('asks for a reason, then sends the report', async () => {
    const { container, onSend } = setup();
    await click('Send report');
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a reason');
    expect(onSend).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('radio', { name: /my work/ }));
    expect(screen.queryByRole('alert')).toBeNull();
    await userEvent.type(screen.getByRole('textbox', { name: /how to reach you/ }), 'Me');
    await click('Send report');
    expect(onSend).toHaveBeenCalledExactlyOnceWith({ details: 'Me', reason: 'rights' });
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('reports a failure and can be cancelled', async () => {
    const { onCancel } = setup({ hasError: true });
    expect(screen.getByRole('alert')).toHaveTextContent('was not sent');
    await click('Cancel');

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('waits while the report is being sent', () => {
    setup({ isPending: true });

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByRole('textbox')).toBeDisabled();
  });
});
