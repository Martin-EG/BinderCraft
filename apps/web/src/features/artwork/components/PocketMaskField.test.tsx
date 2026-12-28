import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createTestPlan } from '../testing/createTestPlan';
import type { EditedImageLayer } from '../types/layer';
import { PocketMaskField } from './PocketMaskField';

const plan = createTestPlan();
const setup = (layer: Partial<EditedImageLayer> = {}, windows = plan.windows) => {
  const onChange = vi.fn();
  renderWithDesign(
    <PocketMaskField
      geometry={testTemplate.geometry}
      layer={createEditedLayer(layer)}
      onChange={onChange}
      plan={{ ...plan, windows }}
    />,
  );
  return onChange;
};
const getBox = (name: string) => screen.getByRole('checkbox', { name });

describe('PocketMaskField', () => {
  it('hides the layer in a pocket', async () => {
    const onChange = setup();
    expect(getBox('Pocket 1')).toBeChecked();
    await userEvent.click(getBox('Pocket 2'));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      pockets: [{ column: 0, row: 0 }],
    });
  });

  it('shows the layer everywhere again and keeps one pocket', async () => {
    const onChange = setup({ pockets: [{ column: 0, row: 0 }] });
    expect(getBox('Pocket 1')).toBeDisabled();
    await userEvent.click(getBox('Pocket 2'));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ pockets: null });
  });

  it('protects a locked layer', () => {
    setup({ isLocked: true });

    expect(getBox('Pocket 2')).toBeDisabled();
  });

  it('is not needed for one pocket', () => {
    setup({}, plan.windows.slice(0, 1));

    expect(screen.queryByRole('checkbox')).toBeNull();
  });
});
