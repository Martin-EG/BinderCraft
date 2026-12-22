import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createPrintDesign } from '../testing/createPrintDesign';
import { ResolutionNote } from './ResolutionNote';

const sharp = createPrintDesign({ size: { width: 750, height: 1050 } });
const soft = createPrintDesign({ size: { width: 375, height: 525 } });

describe('ResolutionNote', () => {
  it.each([
    ['one sharp artwork', [sharp], 'Prints at 300 PPI.'],
    ['one soft artwork', [soft], /^Prints at 150 PPI and may look soft/],
    ['a sharp page', [sharp, sharp], 'All artwork prints at 300 PPI or more.'],
    ['a page with soft artwork', [sharp, soft], /^Some artwork prints at 150 PPI/],
    ['text and colors', [{ ...sharp, images: [] }], /^Text and colors print at full/],
  ])('describes %s', (_, designs, text) => {
    renderWithDesign(<ResolutionNote designs={designs} />);

    expect(screen.getByText(text)).toBeVisible();
  });
});
