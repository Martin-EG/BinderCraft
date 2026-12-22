import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { useStudioLayers } from '../hooks/useStudioLayers';
import { createEditedLayer } from '../testing/createEditedLayer';
import { DesignControls } from './DesignControls';

const layers = [
  createEditedLayer({ name: 'base.png' }),
  createEditedLayer({ id: 'top', name: 'top.png' }),
];
const onGapModeChange = vi.fn();

const Studio = ({
  artboard,
}: Pick<ComponentProps<typeof DesignControls>, 'artboard'>) => (
  <DesignControls
    artboard={artboard}
    gapMode="compensated"
    onGapModeChange={onGapModeChange}
    studio={useStudioLayers(layers)}
  />
);

describe('DesignControls', () => {
  it('shows settings for the selected layer', async () => {
    renderWithDesign(<Studio artboard={{ height: 200, width: 300 }} />);
    expect(screen.getByRole('heading', { name: 'Settings for top.png' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'base.png' }));
    expect(screen.getByRole('heading', { name: 'Settings for base.png' })).toBeVisible();

    await userEvent.click(screen.getByRole('radio', { name: /Keep all artwork/ }));
    expect(onGapModeChange).toHaveBeenCalledExactlyOnceWith('continuous');
  });

  it('has no layer settings without pockets', () => {
    renderWithDesign(<Studio artboard={undefined} />);

    expect(screen.getByRole('button', { name: 'top.png' })).toBeVisible();
    expect(screen.queryByRole('slider')).toBeNull();
  });
});
