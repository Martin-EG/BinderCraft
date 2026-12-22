import { describe, expect, it, vi } from 'vitest';

import { readPngSize } from '@bindercraft/print';

import { createPrintDesign } from '../testing/createPrintDesign';
import { createSplitCanvas } from '../testing/createSplitCanvas';
import { renderPrintDesign } from './renderPrintDesign';

const setup = (width: number) => {
  const release = vi.fn();
  const source = createSplitCanvas(width, 10, ['red']);
  const design = createPrintDesign({ openSource: async () => ({ release, source }) });
  return { design, release };
};

describe('renderPrintDesign', () => {
  it('renders inserts and an optional master', async () => {
    const { design, release } = setup(10);
    const { inserts, master } = await renderPrintDesign(design, true);

    expect(inserts.map(readPngSize)).toEqual([{ width: 750, height: 1050 }]);
    expect(master && readPngSize(master)).toEqual({ width: 750, height: 1050 });
    expect(release).toHaveBeenCalledOnce();
    expect((await renderPrintDesign(design, false)).master).toBeNull();
  });

  it('frees the image after a failure', async () => {
    const { design, release } = setup(0);

    await expect(renderPrintDesign(design, false)).rejects.toThrow();
    expect(release).toHaveBeenCalledOnce();
  });
});
