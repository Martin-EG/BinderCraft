import { screen } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';

import { PlacedCard } from '@features/cards/components/PlacedCard';
import { cardRepository } from '@features/cards/data/cardRepository';
import { renderFeature } from '@features/common/testing/renderFeature';

import BinderLayout from './layout';

const card = { id: 'saved', name: 'Snapshot', setName: '', collectorNumber: '' };

beforeEach(() => localStorage.clear());

it('gives its pages the cards of the account', async () => {
  await cardRepository.save(card);
  renderFeature(
    <BinderLayout>
      <PlacedCard cardId={card.id} />
    </BinderLayout>,
  );

  expect(await screen.findByText('Snapshot')).toBeVisible();
});
