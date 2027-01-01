import { useEffect, useState } from 'react';

import { createBenchmarkBinder } from '../data/createBenchmarkBinder';
import { createCardPictures } from '../data/createCardPictures';
import type { BenchmarkSetup } from '../types/benchmark';

export const useBenchmarkSetup = (leafCount: number) => {
  const [setup, setSetup] = useState<BenchmarkSetup>({ status: 'idle' });
  const pictures = setup.status === 'ready' ? setup.fixture.pictures : null;

  useEffect(
    () => () => Object.values(pictures ?? {}).forEach((url) => URL.revokeObjectURL(url)),
    [pictures],
  );

  const prepare = async () => {
    const { binder, cards } = createBenchmarkBinder(leafCount);
    const total = cards.length;
    setSetup({ status: 'preparing', done: 0, total });
    try {
      const urls = await createCardPictures(cards, (done) =>
        setSetup({ status: 'preparing', done, total }),
      );
      setSetup({ status: 'ready', fixture: { binder, cards, pictures: urls } });
    } catch {
      setSetup({ status: 'failed' });
    }
  };

  return { prepare, setup };
};
