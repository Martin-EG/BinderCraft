import { describe, expect, it, vi } from 'vitest';

import { readPngSize } from '@bindercraft/print';
import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { createPrintDesign } from '../testing/createPrintDesign';
import { NO_MASK } from './maskOptions';
import { renderPrintDesign } from './renderPrintDesign';

const setup = (width: number) => {
  const release = vi.fn();
  const source = createSplitCanvas(width, 10, ['red']);
  const layers = [
    {
      ...NO_MASK,
      image: { source },
      kind: 'image' as const,
      opacity: 100,
      pockets: null,
      rotation: 0,
      scale: 100,
      x: 50,
      y: 50,
    },
  ];
  const design = createPrintDesign({ openLayers: async () => ({ layers, release }) });
  return { design, release };
};

describe('renderPrintDesign', () => {
  it('renders inserts and an optional master', async () => {
    const { design, release } = setup(10);
    const onMaster = vi.fn();
    const { inserts, master } = await renderPrintDesign(design, true, onMaster);
    expect(onMaster).toHaveBeenCalledExactlyOnceWith(expect.any(HTMLCanvasElement));

    expect(inserts.map(readPngSize)).toEqual([{ width: 750, height: 1050 }]);
    expect(master && readPngSize(master)).toEqual({ width: 750, height: 1050 });
    expect(release).toHaveBeenCalledOnce();
    expect((await renderPrintDesign(design, false)).master).toBeNull();
  });

  it('frees the images after a failure', async () => {
    const { design, release } = setup(0);

    await expect(renderPrintDesign(design, false)).rejects.toThrow();
    expect(release).toHaveBeenCalledOnce();
  });
});
