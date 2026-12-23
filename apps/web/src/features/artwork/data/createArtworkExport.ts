import type { Binder, FaceSide } from '@bindercraft/domain';
import { getPocketNumber, getTemplate } from '@bindercraft/domain';
import type { PaperKey } from '@bindercraft/print';
import {
  createPrintManifest,
  createPrintPdf,
  createSheetLayout,
  createZip,
  getPanelFileName,
  paperSizes,
  standardInsertProfile,
} from '@bindercraft/print';
import type { Messages } from '@i18n/types/messages';

import type { DownloadFile, ExportFormat } from '../types/artwork';
import type { PrintDesign } from '../types/print';
import { renderPrintDesign } from './renderPrintDesign';

export interface ArtworkExportInput {
  readonly binder: Pick<Binder, 'templateKey' | 'templateVersion'>;
  readonly designs: readonly PrintDesign[];
  readonly format: ExportFormat;
  readonly leafNumber: number;
  readonly paper: PaperKey;
  readonly side: FaceSide;
}

export const createArtworkExport = async (
  messages: Messages,
  { binder, designs, format, leafNumber, paper, side }: ArtworkExportInput,
): Promise<DownloadFile> => {
  const template = getTemplate(binder.templateKey, binder.templateVersion);
  const isPage = designs.length > 1;
  const baseName = `bindercraft-leaf-${leafNumber}-${side}${isPage ? '-page' : ''}`;

  // Large images are rendered one at a time to limit memory use.
  const rendered = [];
  for (const design of designs) {
    rendered.push({ design, ...(await renderPrintDesign(design, format === 'zip')) });
  }

  const panels = rendered
    .flatMap(({ design, inserts }, designIndex) =>
      design.plan.windows.flatMap((window, index) => {
        const png = inserts[index];
        if (!png) return [];
        const pocket = getPocketNumber(template.geometry, window.position);
        return {
          artwork: designIndex + 1,
          fileName: getPanelFileName(leafNumber, side, window.position),
          label: messages.artwork.pdfPanel(leafNumber, side, pocket),
          png,
          pocket,
          window,
        };
      }),
    )
    .toSorted((first, second) => first.pocket - second.pocket);
  const { trim } = standardInsertProfile;
  const layout = createSheetLayout(paperSizes[paper], trim, panels.length);
  const pdf = await createPrintPdf(panels, layout, {
    title: messages.artwork.pdfTitle,
    instructions: messages.artwork.pdfInstructions,
    calibration: messages.artwork.pdfCalibration,
  });
  if (format === 'pdf') {
    return { bytes: pdf, mimeType: 'application/pdf', name: `${baseName}.pdf` };
  }

  const getMasterFile = (index: number): string =>
    isPage ? `master-${index + 1}.png` : 'master.png';
  const manifest = createPrintManifest({
    artworks: designs.map(({ gapMode, plan }, index) => ({
      gapMode,
      masterFile: getMasterFile(index),
      masterPixels: plan.masterPixels,
    })),
    layout,
    panels,
    paper,
    profile: standardInsertProfile,
    template,
  });
  const bytes = createZip({
    'print.pdf': pdf,
    'manifest.json': new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
    ...Object.fromEntries(
      rendered.flatMap(({ master }, index) =>
        master ? [[getMasterFile(index), master]] : [],
      ),
    ),
    ...Object.fromEntries(
      panels.map(({ fileName, png }) => [`inserts/${fileName}`, png]),
    ),
  });
  return { bytes, mimeType: 'application/zip', name: `${baseName}.zip` };
};
