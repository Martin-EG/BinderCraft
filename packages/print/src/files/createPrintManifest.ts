import type { ManifestInput } from '../types/print';

export const createPrintManifest = ({
  artworks,
  layout,
  panels,
  paper,
  profile,
  references,
  template,
}: ManifestInput) => ({
  schemaVersion: 3,
  unit: 'mm',
  template: { key: template.key, version: template.version },
  profile: {
    key: profile.key,
    version: profile.version,
    verificationStatus: profile.verificationStatus,
  },
  ppi: profile.ppi,
  paper,
  sheetCount: layout.sheetCount,
  artworks: artworks.map(({ gapMode, masterFile, masterPixels }) => ({
    gapMode,
    masterFile,
    masterPixels,
  })),
  panels: panels.map(({ artwork, fileName, pocket, window }, index) => ({
    artwork,
    fileName,
    pocket,
    row: window.position.row + 1,
    column: window.position.column + 1,
    sheet: (layout.slots[index]?.sheet ?? 0) + 1,
    trim: window.trim,
    masterCrop: window.pixels,
  })),
  pocketMap: {
    file: references.pocketMapFile,
    pockets: references.pockets.map(({ fileName, pocket, position, status }) => ({
      pocket,
      row: position.row + 1,
      column: position.column + 1,
      status,
      fileName,
    })),
  },
  assemblyPreview: { file: references.previewFile, referenceOnly: true },
});
