import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { motifPaths } from '../data/pocketCards';
import { PocketCard } from './PocketCard';

it.each(['aqua', 'sun'] as const)('draws an original %s card in its pocket', (tone) => {
  const { container } = renderWithDesign(
    <svg>
      <PocketCard motif="peak" tone={tone} x={6} y={99} />
    </svg>,
  );

  expect(container.querySelector('g')).toHaveAttribute('transform', 'translate(6 99)');
  expect(container.querySelector('path')).toHaveAttribute('d', motifPaths.peak);
});
