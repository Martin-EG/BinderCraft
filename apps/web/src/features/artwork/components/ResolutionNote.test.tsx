import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ResolutionNote } from './ResolutionNote';

const masterMm = { width: 127, height: 88.9 };
const source = { width: 1500, height: 1050 };

describe('ResolutionNote', () => {
  it('confirms full print resolution', () => {
    renderWithDesign(
      <ResolutionNote
        framing={{ zoom: 1, focusX: 0.5, focusY: 0.5 }}
        masterMm={masterMm}
        source={source}
      />,
    );

    expect(screen.getByText('Prints at 300 PPI.')).toBeVisible();
  });

  it('warns when zoom lowers the resolution', () => {
    renderWithDesign(
      <ResolutionNote
        framing={{ zoom: 2, focusX: 0.5, focusY: 0.5 }}
        masterMm={masterMm}
        source={source}
      />,
    );

    expect(screen.getByText(/Prints at 150 PPI and may look soft/)).toBeVisible();
  });
});
