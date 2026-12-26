import { describe, expect, it } from 'vitest';

import { binderTemplates } from '@bindercraft/domain';
import { getFaceSize } from '@bindercraft/geometry';

import { getCoverSize } from './coverSize';
import { getCoverLayout } from './getCoverLayout';

const size = { width: 200, height: 260 };

describe('getCoverLayout', () => {
  it.each(binderTemplates)('keeps the card above the title on $key', ({ geometry }) => {
    const cover = getCoverSize(getFaceSize(geometry));
    const { card, hinge, title } = getCoverLayout(cover, {
      hasCard: true,
      hasTitle: true,
    });
    if (!card || !title) throw new Error('Expected a card and a title');

    expect(card.x).toBeGreaterThan(hinge.width);
    expect(card.x + card.width).toBeLessThan(cover.width);
    expect(card.y).toBeGreaterThan(0);
    expect(card.y + card.height).toBeLessThan(title.y);
    expect(title.y + title.height).toBeLessThan(cover.height);
    expect(card.width / card.height).toBeCloseTo(66 / 91, 6);
  });

  it('gives the free space to the only element', () => {
    const both = getCoverLayout(size, { hasCard: true, hasTitle: true });
    const onlyCard = getCoverLayout(size, { hasCard: true, hasTitle: false });
    const onlyTitle = getCoverLayout(size, { hasCard: false, hasTitle: true });

    expect(onlyCard.title).toBeNull();
    expect(onlyCard.card?.height).toBeGreaterThan(both.card?.height ?? Infinity);
    expect(onlyTitle.card).toBeNull();
    expect(onlyTitle.title?.height).toBeGreaterThan(both.title?.height ?? Infinity);
  });

  it('leaves a plain cover empty', () => {
    expect(getCoverLayout(size, { hasCard: false, hasTitle: false })).toMatchObject({
      card: null,
      title: null,
    });
  });
});
