import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ViewSwitch } from './ViewSwitch';

describe('ViewSwitch', () => {
  it('requests the other view', async () => {
    const onChange = vi.fn();
    renderWithDesign(<ViewSwitch onChange={onChange} view="flat" />);
    expect(screen.getByRole('radio', { name: 'Flat' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: '3D' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith('spatial');
  });
});
