import type { FileBytes, GapMode, PaperKey } from '@bindercraft/print';

export type ImageErrorCode = 'type' | 'size' | 'damaged';

export interface ArtworkImage {
  readonly file: File;
  readonly source: ImageBitmap;
  readonly url: string;
}

export interface FramingPercent {
  readonly zoom: number;
  readonly horizontal: number;
  readonly vertical: number;
}

export type ExportFormat = 'pdf' | 'zip';

export interface DownloadFile {
  readonly bytes: FileBytes;
  readonly name: string;
  readonly mimeType: string;
}

export interface ExportSettings {
  readonly gapMode: GapMode;
  readonly paper: PaperKey;
}
