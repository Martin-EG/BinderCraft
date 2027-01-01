import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { useCardName } from '@features/cards/hooks/useCardName';
import { renderFeature } from '@features/common/testing/renderFeature';

import { createBenchmarkBinder } from '../data/createBenchmarkBinder';
import { BenchmarkSourceProvider } from './BenchmarkSourceProvider';

const fixture = { ...createBenchmarkBinder(1), pictures: {} };

const Probe = () => {
  const getName = useCardName();
  const { isLoading } = useBinderArtwork(fixture.binder.id);
  return (
    <p>
      {getName('benchmark-card-1')}
      {isLoading ? '' : ' ready'}
    </p>
  );
};

it('offers the made-up cards without artwork', async () => {
  renderFeature(
    <BenchmarkSourceProvider fixture={fixture}>
      <Probe />
    </BenchmarkSourceProvider>,
  );

  expect(await screen.findByText('Card 1 ready')).toBeVisible();
});
