import type { FileBytes } from '@bindercraft/print';
import { standardInsertProfile } from '@bindercraft/print';

import type { PrintDesign } from '../types/print';
import { encodeCanvas } from './encodeCanvas';
import { encodePng } from './encodePng';
import { loadTextFonts } from './loadTextFonts';
import { renderMaster } from './renderMaster';

interface RenderedDesign {
  readonly inserts: readonly FileBytes[];
  readonly master: FileBytes | null;
}

export const renderPrintDesign = async (
  { openLayers, plan }: PrintDesign,
  hasMaster: boolean,
  onMaster?: (canvas: HTMLCanvasElement) => void,
): Promise<RenderedDesign> => {
  const { ppi } = standardInsertProfile;
  const { layers, release } = await openLayers();
  try {
    await loadTextFonts(layers);
    const canvas = renderMaster(layers, plan);
    onMaster?.(canvas);
    const inserts = await Promise.all(
      plan.windows.map(({ pixels }) => encodePng(canvas, pixels, ppi)),
    );
    const master = hasMaster ? await encodeCanvas(canvas, ppi) : null;
    return { inserts, master };
  } finally {
    release();
  }
};
