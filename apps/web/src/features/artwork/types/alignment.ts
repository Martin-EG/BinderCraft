export interface GrayImage {
  readonly height: number;
  readonly pixels: Float32Array;
  readonly width: number;
}

export interface ImageArea {
  readonly height: number;
  readonly left: number;
  readonly top: number;
  readonly width: number;
}

export interface CardDrift {
  readonly scale: number;
  readonly x: number;
  readonly y: number;
}
