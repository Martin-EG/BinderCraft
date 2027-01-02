import type { CropWindow, SizeMm } from '@bindercraft/geometry';

export type PaperKey = 'a4' | 'letter';
export type GapMode = 'continuous' | 'compensated';
export type FileBytes = Uint8Array<ArrayBuffer>;

export interface PrintProfile {
  readonly key: string;
  readonly version: number;
  readonly trim: SizeMm;
  readonly ppi: number;
  readonly verificationStatus: 'unverified' | 'verified';
}

export interface SheetSlot {
  readonly sheet: number;
  readonly x: number;
  readonly y: number;
}

export interface SheetLayout {
  readonly paper: SizeMm;
  readonly trim: SizeMm;
  readonly sheetCount: number;
  readonly slots: readonly SheetSlot[];
}

export interface PrintPanel {
  readonly fileName: string;
  readonly label: string;
  readonly png: FileBytes;
}

export interface PrintLabels {
  readonly title: string;
  readonly instructions: string;
  readonly calibration: string;
}

export interface ManifestPocket {
  readonly fileName: string | null;
  readonly pocket: number;
  readonly position: { readonly row: number; readonly column: number };
  readonly status: 'insert' | 'reserved' | 'unused';
}

export interface ManifestInput {
  readonly template: { readonly key: string; readonly version: number };
  readonly profile: PrintProfile;
  readonly paper: PaperKey;
  readonly artworks: readonly {
    readonly gapMode: GapMode;
    readonly masterFile: string;
    readonly masterPixels: { readonly width: number; readonly height: number };
  }[];
  readonly layout: SheetLayout;
  readonly panels: readonly {
    readonly artwork: number;
    readonly fileName: string;
    readonly pocket: number;
    readonly window: CropWindow;
  }[];
  readonly references: {
    readonly pocketMapFile: string;
    readonly pockets: readonly ManifestPocket[];
    readonly previewFile: string;
  };
}
