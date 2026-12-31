import type { ImageFault } from '@bindercraft/images';

export type ImageErrorCode = ImageFault | 'total';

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
