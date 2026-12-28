export type ImageErrorCode = 'type' | 'size' | 'damaged' | 'total';
export type ImageFormat = 'jpeg' | 'png' | 'webp';
export type ImageBytes = Uint8Array<ArrayBuffer>;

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
