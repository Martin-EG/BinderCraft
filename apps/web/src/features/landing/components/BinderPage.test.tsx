import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { plannedPage, sceneCards } from '../data/pocketCards';
import { BinderPage } from './BinderPage';

const cardSelector = 'rect[width="57"]';

describe('BinderPage', () => {
  it('shows the planned cards and leaves the other pockets empty', () => {
    const { container } = renderWithDesign(
      <BinderPage cards={plannedPage} side="left" />,
    );

    expect(container.querySelectorAll(cardSelector)).toHaveLength(7);
    expect(container.querySelector('linearGradient')).toBeNull();
  });

  it.each([
    ['left', 'translate(0 0)'],
    ['right', 'translate(-217 0)'],
  ] as const)('continues the landscape on the %s page', (side, position) => {
    const { container } = renderWithDesign(
      <BinderPage cards={sceneCards[side]} hasLandscape side={side} />,
    );

    expect(container.querySelector('[clip-path] > g')).toHaveAttribute(
      'transform',
      position,
    );
    expect(container.querySelectorAll(cardSelector)).toHaveLength(1);
  });
});
