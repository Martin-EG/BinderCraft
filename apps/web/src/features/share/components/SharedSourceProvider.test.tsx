import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { useCards } from '@features/binder/hooks/useCards';
import { renderFeature } from '@features/binder/testing/renderFeature';

import { testShared } from '../testing/sharedFixture';
import { SharedSourceProvider } from './SharedSourceProvider';

const CardNames = () => <p>{useCards().data?.map(({ name }) => name)}</p>;

it('serves shared cards and follows renewed content', async () => {
  const { rerender } = renderFeature(
    <SharedSourceProvider shared={testShared}>
      <CardNames />
    </SharedSourceProvider>,
  );
  expect(await screen.findByText('Snapshot')).toBeVisible();

  const cards = testShared.cards.map((card) => ({ ...card, name: 'Renamed' }));
  rerender(
    <SharedSourceProvider shared={{ ...testShared, cards }}>
      <CardNames />
    </SharedSourceProvider>,
  );
  expect(await screen.findByText('Renamed')).toBeVisible();
});
