import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { createTestPlan } from '../testing/createTestPlan';
import { createArtworkPlan } from './createArtworkPlan';
import { getPromptLayout } from './getPromptLayout';

const { geometry } = testTemplate;

describe('getPromptLayout', () => {
  it('locates cards and inserts in the pixels of the print', () => {
    const region = [
      { row: 0, column: 1 },
      { row: 1, column: 1 },
      { row: 0, column: 0 },
    ];
    const input = { face: artworkFace, gapMode: 'continuous', geometry } as const;
    const plan = createArtworkPlan({ ...input, region });

    expect(getPromptLayout({ ...input, plan })).toEqual({
      width: 1500,
      height: 2100,
      cards: [{ pocket: 3, left: 0, top: 1050, right: 750, bottom: 2100 }],
      inserts: [
        { pocket: 2, left: 750, top: 0, right: 1500, bottom: 1050 },
        { pocket: 4, left: 750, top: 1050, right: 1500, bottom: 2100 },
        { pocket: 1, left: 0, top: 0, right: 750, bottom: 1050 },
      ],
    });
  });

  it('places a card beyond the image and includes the seam', () => {
    const plan = createTestPlan();
    const layout = getPromptLayout({
      face: artworkFace,
      gapMode: 'compensated',
      geometry,
      plan,
    });

    expect(layout?.cards[0]?.top).toBe(Math.round((geometry.pitch.y * 300) / 25.4));
    expect(layout?.cards[0]?.top).toBeGreaterThan(layout?.height ?? Infinity);
  });

  it('has no layout without printable pockets', () => {
    const input = { face: artworkFace, gapMode: 'continuous', geometry } as const;
    const plan = createArtworkPlan({ ...input, region: [{ row: 1, column: 0 }] });

    expect(getPromptLayout({ ...input, plan })).toBeNull();
    expect(getPromptLayout({ ...input, plan: null })).toBeNull();
  });
});
