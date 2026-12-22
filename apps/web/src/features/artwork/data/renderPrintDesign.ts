import type { FileBytes } from '@bindercraft/print';
import { standardInsertProfile } from '@bindercraft/print';

import type { PrintDesign } from '../types/print';
import { encodePng } from './encodePng';
import { renderMaster } from './renderMaster';

interface RenderedDesign {
  readonly inserts: readonly FileBytes[];
  readonly master: FileBytes | null;
}

export const renderPrintDesign = async (
  { framing, openSource, plan }: PrintDesign,
  hasMaster: boolean,
): Promise<RenderedDesign> => {
  const { ppi } = standardInsertProfile;
  const { release, source } = await openSource();
  try {
    const canvas = renderMaster(source, plan, framing);
    const inserts = await Promise.all(
      plan.windows.map(({ pixels }) => encodePng(canvas, pixels, ppi)),
    );
    const bounds = { left: 0, top: 0, right: canvas.width, bottom: canvas.height };
    const master = hasMaster ? await encodePng(canvas, bounds, ppi) : null;
    return { inserts, master };
  } finally {
    release();
  }
};
