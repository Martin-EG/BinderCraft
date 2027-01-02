import type { Binder, PageFace } from '@bindercraft/domain';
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
import { createAssemblyPreview } from './createAssemblyPreview';
import { createPageLayout } from './createPageLayout';
import { renderPocketMap } from './renderPocketMap';
import { renderPrintDesign } from './renderPrintDesign';

export interface ArtworkExportInput {
  readonly binder: Pick<Binder, 'templateKey' | 'templateVersion'>;
  readonly designs: readonly PrintDesign[];
  readonly face: PageFace;
  readonly format: ExportFormat;
  readonly leafNumber: number;
  readonly paper: PaperKey;
}

const POCKET_MAP_FILE = 'pocket-map.png';
const PREVIEW_FILE = 'assembly-preview-reference.png';

export const createArtworkExport = async (
  messages: Messages,
  { binder, designs, face, format, leafNumber, paper }: ArtworkExportInput,
): Promise<DownloadFile> => {
  const template = getTemplate(binder.templateKey, binder.templateVersion);
  const { side } = face;
  const isPage = designs.length > 1;
  const baseName = `bindercraft-leaf-${leafNumber}-${side}${isPage ? '-page' : ''}`;

  const pageLayout = createPageLayout(
    template.geometry,
    face,
    designs.flatMap(({ plan }) =>
      plan.windows.map(({ position }) => ({
        fileName: getPanelFileName(leafNumber, side, position),
        position,
      })),
    ),
  );
  const preview =
    format === 'zip'
      ? createAssemblyPreview(
          messages,
          pageLayout,
          messages.artwork.previewTitle(leafNumber, side),
        )
      : null;

  // Large images are rendered one at a time to limit memory use.
  const rendered = [];
  for (const design of designs) {
    const result = await renderPrintDesign(design, format === 'zip', (master) =>
      preview?.addInserts(master, design.plan.windows),
    );
    rendered.push({ design, ...result });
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
  if (!preview) {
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
    references: {
      pocketMapFile: POCKET_MAP_FILE,
      pockets: pageLayout.pockets,
      previewFile: PREVIEW_FILE,
    },
    template,
  });
  const pocketMap = await renderPocketMap(
    messages,
    pageLayout,
    messages.artwork.mapTitle(leafNumber, side),
  );
  const bytes = createZip({
    'print.pdf': pdf,
    'manifest.json': new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
    [POCKET_MAP_FILE]: pocketMap,
    [PREVIEW_FILE]: await preview.toPng(),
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
