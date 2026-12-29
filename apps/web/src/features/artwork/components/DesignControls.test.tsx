import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { useStudio } from '../hooks/useStudio';
import { artworkBinder, artworkFace } from '../testing/artworkFixture';
import { createEditedLayer } from '../testing/createEditedLayer';
import { testDesign } from '../testing/designFixture';
import type { DesignLayout } from '../types/design';
import { DesignControls } from './DesignControls';

const layers = [
  createEditedLayer({ name: 'base.png' }),
  createEditedLayer({ id: 'top', name: 'top.png' }),
];
const Studio = ({ region = testDesign.region }: Partial<DesignLayout>) => (
  <DesignControls
    face={artworkFace}
    studio={useStudio({
      binder: artworkBinder,
      face: artworkFace,
      saved: { design: { ...testDesign, region }, layers },
      taken: [],
    })}
  />
);

describe('DesignControls', () => {
  it('shows settings for the selected layer', async () => {
    renderWithCards(<Studio />);
    expect(screen.getByRole('heading', { name: 'Settings for top.png' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'base.png' }));
    expect(screen.getByRole('heading', { name: 'Settings for base.png' })).toBeVisible();

    const keepAll = screen.getByRole('radio', { name: /Keep all artwork/ });
    await userEvent.click(keepAll);
    expect(keepAll).toBeChecked();
  });

  it('has no layer settings without pockets', () => {
    renderWithCards(<Studio region={[]} />);

    expect(screen.getByRole('button', { name: 'top.png' })).toBeVisible();
    expect(screen.queryByRole('slider')).toBeNull();
  });
});
