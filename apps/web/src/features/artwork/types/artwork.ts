import type { FileBytes } from '@bindercraft/print';

export type ExportFormat = 'pdf' | 'zip';

export interface DownloadFile {
  readonly bytes: FileBytes;
  readonly name: string;
  readonly mimeType: string;
}
