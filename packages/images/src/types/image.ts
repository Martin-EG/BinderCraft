export type ImageBytes = Uint8Array<ArrayBuffer>;
export type ImageFault = 'type' | 'size' | 'damaged';
export type ImageFormat = 'jpeg' | 'png' | 'webp';
export type ImageRole = 'original' | 'preview';

export interface CheckedImage {
  readonly bytes: ImageBytes;
  readonly type: string;
}

export interface FileChunk {
  readonly content: ImageBytes;
  readonly type: string;
}

export interface ImageSize {
  readonly height: number;
  readonly width: number;
}
