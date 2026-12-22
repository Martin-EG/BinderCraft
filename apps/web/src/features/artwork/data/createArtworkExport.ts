import type { Binder, FaceSide } from '@bindercraft/domain';
import { getPocketNumber, getTemplate } from '@bindercraft/domain';
import type { ArtworkFraming, CropPlan } from '@bindercraft/geometry';
import {
  createPrintManifest,
  createPrintPdf,
  createSheetLayout,
  createZip,
  getPanelFileName,
  paperSizes,
  standardInsertProfile,
} from '@bindercraft/print';
import { messages } from '@i18n/messages';

import type { DownloadFile, ExportFormat, ExportSettings } from '../types/artwork';
import { encodePng } from './encodePng';
import { renderMaster } from './renderMaster';

export interface ArtworkExportInput {
  readonly binder: Pick<Binder, 'templateKey' | 'templateVersion'>;
  readonly format: ExportFormat;
  readonly framing: ArtworkFraming;
  readonly leafNumber: number;
  readonly plan: CropPlan;
  readonly settings: ExportSettings;
  readonly side: FaceSide;
  readonly source: ImageBitmap | HTMLCanvasElement;
}

export const createArtworkExport = async ({
  binder,
  format,
  framing,
  leafNumber,
  plan,
  settings,
  side,
  source,
}: ArtworkExportInput): Promise<DownloadFile> => {
  const { ppi, trim } = standardInsertProfile;
  const template = getTemplate(binder.templateKey, binder.templateVersion);
  const layout = createSheetLayout(paperSizes[settings.paper], trim, plan.windows.length);
  const master = renderMaster(source, plan, framing);
  const baseName = `bindercraft-leaf-${leafNumber}-${side}`;

  const panels = await Promise.all(
    plan.windows.map(async (window) => {
      const pocket = getPocketNumber(template.geometry, window.position);
      return {
        fileName: getPanelFileName(leafNumber, side, window.position),
        label: messages.artwork.pdfPanel(leafNumber, side, pocket),
        png: await encodePng(master, window.pixels, ppi),
        pocket,
        window,
      };
    }),
  );
  const pdf = await createPrintPdf(panels, layout, {
    title: messages.artwork.pdfTitle,
    instructions: messages.artwork.pdfInstructions,
    calibration: messages.artwork.pdfCalibration,
  });
  if (format === 'pdf') {
    return { bytes: pdf, mimeType: 'application/pdf', name: `${baseName}.pdf` };
  }

  const manifest = createPrintManifest({
    ...settings,
    layout,
    masterPixels: plan.masterPixels,
    panels,
    profile: standardInsertProfile,
    template,
  });
  const masterRect = { left: 0, top: 0, right: master.width, bottom: master.height };
  const bytes = createZip({
    'print.pdf': pdf,
    'master.png': await encodePng(master, masterRect, ppi),
    'manifest.json': new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
    ...Object.fromEntries(
      panels.map(({ fileName, png }) => [`inserts/${fileName}`, png]),
    ),
  });
  return { bytes, mimeType: 'application/zip', name: `${baseName}.zip` };
};
