import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { buildBinder, testTemplate } from '@bindercraft/domain/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { createTestPlan } from '../testing/createTestPlan';
import { ArtPromptPanel } from './ArtPromptPanel';

const [leaf] = buildBinder([
  {
    front: [
      [1, 1, 'sample-2'],
      [1, 0, 'sample-1'],
    ],
  },
]).leaves;
if (!leaf) throw new Error('Expected a leaf');
const { front: face } = leaf;

it('starts with the first card and keeps choices after closing', async () => {
  const studio = {
    addImage: vi.fn(),
    gapMode: 'compensated',
    geometry: testTemplate.geometry,
    imageError: null,
    plan: createTestPlan(),
    selectEmptyPockets: vi.fn(),
    stack: { isFull: false },
  } as const;
  renderWithCards(<ArtPromptPanel face={face} studio={studio} />);
  const open = screen.getByRole('button', { name: 'Create a prompt' });
  await userEvent.click(open);
  expect(screen.getByRole('combobox', { name: 'Card to extend' })).toHaveValue('3');
  await userEvent.type(screen.getByRole('textbox', { name: /Scene/ }), 'A lake');
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();

  await userEvent.click(open);
  expect(screen.getByRole('textbox', { name: /Scene/ })).toHaveValue('A lake');
});
