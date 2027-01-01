import { useEffect, useState } from 'react';

import { measureIdleRate } from '../data/measureIdleRate';
import { recordFrames } from '../data/recordFrames';

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

export const useIdleRate = (): number | null => {
  const [rate, setRate] = useState<number | null>(null);

  useEffect(() => {
    let isActive = true;
    void measureIdleRate({ recordFrames, wait }).then((measured) => {
      if (isActive) setRate(measured);
    });
    return () => {
      isActive = false;
    };
  }, []);

  return rate;
};
