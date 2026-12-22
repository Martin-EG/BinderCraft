import type { ManifestInput } from '../types/print';

export const createPrintManifest = ({
  gapMode,
  layout,
  masterPixels,
  panels,
  paper,
  profile,
  template,
}: ManifestInput) => ({
  schemaVersion: 1,
  unit: 'mm',
  template: { key: template.key, version: template.version },
  profile: {
    key: profile.key,
    version: profile.version,
    verificationStatus: profile.verificationStatus,
  },
  ppi: profile.ppi,
  gapMode,
  paper,
  sheetCount: layout.sheetCount,
  masterPixels,
  panels: panels.map(({ fileName, pocket, window }, index) => ({
    fileName,
    pocket,
    row: window.position.row + 1,
    column: window.position.column + 1,
    sheet: (layout.slots[index]?.sheet ?? 0) + 1,
    trim: window.trim,
    masterCrop: window.pixels,
  })),
});
