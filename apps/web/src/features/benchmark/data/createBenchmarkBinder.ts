import type { Binder, Card } from '@bindercraft/domain';
import {
  createBinder,
  getFaceGeometry,
  getTemplate,
  listPocketPositions,
} from '@bindercraft/domain';

interface BenchmarkBinder {
  readonly binder: Binder;
  readonly cards: readonly Card[];
}

const TEMPLATE_KEY = 'standard-9';

export const createBenchmarkBinder = (leafCount: number): BenchmarkBinder => {
  const template = getTemplate(TEMPLATE_KEY, 1);
  let nextId = 0;
  const empty = createBinder(
    { coverColor: 'cobalt', leafCount, name: 'Benchmark', template },
    () => `benchmark-${(nextId += 1)}`,
  );
  const cards: Card[] = [];
  const addCard = (): string => {
    const number = cards.length + 1;
    const id = `benchmark-card-${number}`;
    cards.push({
      id,
      name: `Card ${number}`,
      setName: 'Benchmark',
      collectorNumber: `${number}`,
      photo: { assetId: id, framing: { zoom: 100, horizontal: 50, vertical: 50 } },
    });
    return id;
  };
  const fill = (face: Binder['leaves'][number]['front']) => ({
    ...face,
    placements: listPocketPositions(getFaceGeometry(template.geometry, face.side)).map(
      (position) => ({
        id: `${face.id}-${position.row}-${position.column}`,
        type: 'card' as const,
        cardId: addCard(),
        position,
      }),
    ),
  });
  const leaves = empty.leaves.map((leaf) => ({
    ...leaf,
    front: fill(leaf.front),
    back: fill(leaf.back),
  }));

  return { binder: { ...empty, leaves }, cards };
};
