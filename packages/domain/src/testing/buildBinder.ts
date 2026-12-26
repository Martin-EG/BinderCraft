import { getTemplate } from '../templates/getTemplate';
import type { Binder, PocketPlacement } from '../types/binder';

interface FaceContent {
  readonly front?: readonly (readonly [row: number, column: number, cardId: string])[];
  readonly back?: readonly (readonly [row: number, column: number, cardId: string])[];
}

export const testTemplate = getTemplate('compact-4', 1);

export const buildBinder = (leaves: readonly FaceContent[] = [{}, {}]): Binder => {
  const toPlacements = (faceId: string, content: FaceContent['front'] = []) =>
    content.map(([row, column, cardId]): PocketPlacement => ({
      id: `${faceId}-${row}-${column}`,
      type: 'card',
      position: { row, column },
      cardId,
    }));

  return {
    id: 'binder',
    name: 'Test binder',
    templateKey: testTemplate.key,
    templateVersion: testTemplate.version,
    coverCardId: null,
    coverColor: 'cobalt',
    hasCoverTitle: true,
    revision: 1,
    leaves: leaves.map(({ back, front }, index) => ({
      id: `leaf-${index}`,
      front: {
        id: `leaf-${index}-front`,
        side: 'front',
        placements: toPlacements(`leaf-${index}-front`, front),
      },
      back: {
        id: `leaf-${index}-back`,
        side: 'back',
        placements: toPlacements(`leaf-${index}-back`, back),
      },
    })),
  };
};
